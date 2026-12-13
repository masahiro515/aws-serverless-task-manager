
# Backend Design

## 1. Overview

CloudTask uses a serverless backend built with
AWS Lambda, Python, and Amazon DynamoDB.

Each CRUD operation is implemented as an
independent Lambda function.

## 2. Lambda Functions

| Function | Operation | DynamoDB API |
|---|---|---|
| cloudtask-list-tasks | List | Query |
| cloudtask-create-task | Create | PutItem |
| cloudtask-get-task | Read | GetItem |
| cloudtask-update-task | Update | UpdateItem |
| cloudtask-delete-task | Delete | DeleteItem |

## 3. Configuration

- Region: ap-southeast-2
- DynamoDB table: cloudtask-tasks
- Environment variable: TABLE_NAME
- Language: Python
- SDK: Boto3
- Log retention: 7 days

## 4. Design Decisions

### Function Separation

Independent Lambda functions separate
responsibilities and support fine-grained
IAM permission management.

### Environment Variables

The DynamoDB table name is configured
through an environment variable.

### Unique Identifiers

UUIDs are used to generate task identifiers
without centralized sequence management.

### Conditional Writes

Conditional expressions prevent accidental
overwrites and unintended item creation.

## 5. Security

- Apply the principle of least privilege.
- Restrict DynamoDB access to the target table.
- Obtain user IDs from JWT claims.
- Enforce user-level data access restrictions.
- Validate request parameters.
- Prevent unauthorized attribute modifications.
- Avoid exposing internal error details.
- Do not store AWS credentials in source code.

JWT claims are currently simulated in Lambda
test events. Actual JWT validation will be
implemented using API Gateway and Cognito.

### Authentication Integration

The backend is integrated with Amazon Cognito
through API Gateway JWT authorization.

Lambda functions receive verified JWT claims
from API Gateway.

The authenticated user ID is extracted from:

requestContext.authorizer.jwt.claims.sub

All DynamoDB operations are scoped to the
authenticated user.

The backend does not trust user IDs supplied
through request parameters or request bodies.

Each Lambda function uses a dedicated IAM
execution role following the principle of
least privilege.


## 6. IAM Role Design

The intended execution role configuration is:

| Execution Role | DynamoDB Permission |
|---|---|
| CloudTaskListTasksRole | Query |
| CloudTaskCreateTaskRole | PutItem |
| CloudTaskGetTaskRole | GetItem |
| CloudTaskUpdateTaskRole | UpdateItem |
| CloudTaskDeleteTaskRole | DeleteItem |

Each role requires CloudWatch Logs permissions.

## 7. Implementation Challenges

### Shared IAM Execution Roles

The initial environment assigned shared
execution roles to multiple Lambda functions.

The backend was rebuilt to support
function-level permission isolation.

### Missing Environment Variable

A Lambda initialization error occurred
because TABLE_NAME was not configured.

The issue was resolved by configuring
the required environment variable.

## 8. Error Handling

| Status Code | Description |
|---|---|
| 200 | Successful retrieval or update |
| 201 | Task created |
| 204 | Task deleted |
| 400 | Invalid request |
| 401 | Unauthorized |
| 404 | Task not found |
| 409 | Task conflict |
| 500 | Internal server error |

## 9. Test Results

| Test | Result |
|---|---|
| Create task | Pass |
| Retrieve task | Pass |
| Update task | Pass |
| Delete task | Pass |
| CRUD workflow | Pass |
| Input validation | Pass |
| Cross-user retrieval | Pass |
| Cross-user update | Pass |
| Cross-user deletion | Pass |
| CloudWatch logging | Pass |
| IAM role isolation after rebuild | Pending verification |
| End-to-end JWT authentication | Pending |

## 10. Future Improvements

- Integrate API Gateway HTTP API.
- Implement Cognito authentication.
- Introduce automated testing.
- Manage infrastructure using Terraform.
- Implement CI/CD pipelines.
