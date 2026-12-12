
# Database Design

## 1. Overview

Amazon DynamoDB is used as the primary database
for the CloudTask application.

## 2. Technology Selection

DynamoDB was selected for the following reasons:

- Fully managed NoSQL database
- Serverless architecture
- Automatic scaling
- Low operational overhead
- Pay-per-request pricing

## 3. Table Configuration

| Setting | Value |
|---|---|
| Table name | cloudtask-tasks |
| Partition key | userId (String) |
| Sort key | taskId (String) |
| Capacity mode | On-demand |
| Table class | Standard |
| Encryption | AWS owned key |

## 4. Data Model

| Attribute | Type | Description |
|---|---|---|
| userId | String | User identifier (PK) |
| taskId | String | Task identifier (SK) |
| title | String | Task title |
| description | String | Task description |
| status | String | TODO or DONE |
| createdAt | String | Creation timestamp |
| updatedAt | String | Last update timestamp |

## 5. Access Patterns

| Operation | DynamoDB API |
|---|---|
| List user tasks | Query |
| Get a specific task | GetItem |
| Create a task | PutItem |
| Update a task | UpdateItem |
| Delete a task | DeleteItem |

## 6. Design Decisions

### Composite Primary Key

The combination of userId and taskId uniquely
identifies each task.

### Query Instead of Scan

Query operations enable efficient retrieval
of tasks belonging to a specific user.

### On-demand Capacity

On-demand capacity was selected because the
application has low and unpredictable traffic.

## 7. Security

User-level authorization will be enforced
by AWS Lambda using authenticated Amazon
Cognito user identities.

IAM policies will follow the principle
of least privilege.

## 8. Cost Optimization

- Use on-demand capacity.
- Avoid unnecessary Scan operations.
- Minimize unnecessary data storage.

## 9. Test Results

| Test | Expected | Actual | Result |
|---|---|---|---|
| Scan all items | 3 items | - | Pending |
| Query user-001 | 2 items | - | Pending |
| Query user-002 | 1 item | - | Pending |
| Query user-003 | 0 items | - | Pending |
