import json
import os
import uuid
import logging
import boto3

from datetime import datetime, timezone
from functools import wraps
from botocore.exceptions import ClientError

logger = logging.getLogger()
logger.setLevel(logging.INFO)

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["TABLE_NAME"])


class BadRequest(Exception):
    pass


def response(status_code, body=None):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(body) if body is not None else ""
    }


def get_user_id(event):
    return (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
        .get("sub")
    )


def get_task_id(event):
    task_id = (event.get("pathParameters") or {}).get("taskId")

    if not isinstance(task_id, str) or not task_id:
        raise BadRequest("taskId is required")

    return task_id


def get_body(event):
    try:
        body = json.loads(event.get("body") or "{}")
    except (ValueError, TypeError):
        raise BadRequest("Invalid JSON")

    if not isinstance(body, dict):
        raise BadRequest("Invalid request body")

    return body


def validate_fields(body):
    allowed = {"title", "description", "status"}

    if set(body) - allowed:
        raise BadRequest("Unsupported fields")

    if "title" in body:
        title = body["title"]
        if (
            not isinstance(title, str)
            or not title.strip()
            or len(title) > 120
        ):
            raise BadRequest("Invalid title")

    if "description" in body:
        description = body["description"]
        if (
            not isinstance(description, str)
            or len(description) > 1000
        ):
            raise BadRequest("Invalid description")

    if "status" in body:
        if body["status"] not in ("TODO", "DONE"):
            raise BadRequest("Invalid status")


def now():
    return datetime.now(timezone.utc).isoformat()


def handle_errors(func):
    @wraps(func)
    def wrapper(event, context):
        try:
            user_id = get_user_id(event)

            if not isinstance(user_id, str) or not user_id:
                return response(401, {
                    "message": "Unauthorized"
                })

            return func(event, user_id)

        except BadRequest as error:
            return response(400, {
                "message": str(error)
            })

        except Exception:
            logger.exception("Task operation failed")

            return response(500, {
                "message": "Internal server error"
            })

    return wrapper


@handle_errors
def lambda_handler(event, user_id):
    task_id = get_task_id(event)
    body = get_body(event)

    validate_fields(body)

    if not body:
        raise BadRequest("No fields to update")

    updates = []
    names = {}
    values = {}

    for field, value in body.items():
        names[f"#{field}"] = field
        values[f":{field}"] = value
        updates.append(f"#{field} = :{field}")

    names["#updatedAt"] = "updatedAt"
    values[":updatedAt"] = now()
    updates.append("#updatedAt = :updatedAt")

    names["#pk"] = "userId"
    names["#sk"] = "taskId"

    try:
        result = table.update_item(
            Key={
                "userId": user_id,
                "taskId": task_id
            },
            UpdateExpression="SET " + ", ".join(updates),
            ExpressionAttributeNames=names,
            ExpressionAttributeValues=values,
            ConditionExpression=(
                "attribute_exists(#pk) AND "
                "attribute_exists(#sk)"
            ),
            ReturnValues="ALL_NEW"
        )

    except ClientError as error:
        if error.response["Error"]["Code"] == \
                "ConditionalCheckFailedException":
            return response(404, {
                "message": "Task not found"
            })
        raise

    logger.info("Task updated successfully")

    return response(200, {
        "task": result["Attributes"]
    })
