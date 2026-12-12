
import json
import os
import logging
import boto3
from boto3.dynamodb.conditions import Key

logger = logging.getLogger()
logger.setLevel(logging.INFO)

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["TABLE_NAME"])


def lambda_handler(event, context):

    # Get the authenticated user ID
    claims = (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
    )

    user_id = claims.get("sub")

    if not user_id:
        return {
            "statusCode": 401,
            "body": json.dumps({
                "message": "Unauthorized"
            })
        }

    try:
        # Query tasks belonging to the user
        query_params = {
            "KeyConditionExpression":
                Key("userId").eq(user_id)
        }

        tasks = []

        while True:
            response = table.query(**query_params)
            tasks.extend(response.get("Items", []))

            last_key = response.get("LastEvaluatedKey")

            if not last_key:
                break

            query_params["ExclusiveStartKey"] = last_key

        logger.info("Retrieved %d tasks", len(tasks))

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json"
            },
            "body": json.dumps({
                "tasks": tasks,
                "count": len(tasks)
            })
        }

    except Exception:
        logger.exception("Failed to retrieve tasks")

        return {
            "statusCode": 500,
            "body": json.dumps({
                "message": "Internal server error"
            })
        }
