
# Backend Design

## 1. Overview

The CloudTask backend is implemented using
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

## 3. Design Decisions

### Function Separation

Independent Lambda functions allow
fine-grained IAM permissions and
separation of responsibilities.

### Configuration Management

The DynamoDB table name is configured
using an environment variable.

### Unique Identifiers

UUIDs are used to generate task identifiers
without centralized sequence management.

### Conditional Writes

Conditional expressions prevent accidental
overwrites and unintended item creation.

## 4. Security

- Apply the principle of least privilege.
- Obtain user IDs from authenticated JWT claims.
- Enforce user-level data access restrictions.
- Validate request parameters.
- Prevent unauthorized attribute modifications.
- Avoid exposing internal error details.
- Do not store AWS credentials in source code.

JWT claims are currently simulated in Lambda
test events. Actual authentication will be
implemented using API Gateway and Cognito.

## 5. Error Handling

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

## 6. Monitoring

CloudWatch Logs is used to monitor
function execution and application errors.

## 7. Testing

| Test | Result |
|---|---|
| Create task | Pending |
| Retrieve task | Pending |
| Update task | Pending |
| Delete task | Pending |
| Input validation | Pending |
| Missing user identity | Pending |
| Cross-user access restrictions | Pending |
