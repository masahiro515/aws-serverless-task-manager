
# API Design

## 1. Overview

CloudTask uses Amazon API Gateway HTTP API
to expose REST-style endpoints.

HTTP API was selected for its simplicity,
cost efficiency, and native JWT support.

## 2. API Configuration

| Property | Value |
|---|---|
| API name | cloudtask-api |
| API type | HTTP API |
| Region | ap-southeast-2 |
| Stage | $default |
| Protocol | HTTPS |
| Payload format | 2.0 |
| Integration | Lambda proxy |

## 3. API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | /tasks | List tasks |
| POST | /tasks | Create a task |
| GET | /tasks/{taskId} | Retrieve a task |
| PATCH | /tasks/{taskId} | Update a task |
| DELETE | /tasks/{taskId} | Delete a task |

## 4. Request Example

POST /tasks

```json
{
  "title": "Learn AWS",
  "description": "Study API Gateway",
  "status": "TODO"
}
```

## 5. Response Status Codes

| Code | Description |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

## 6. Authentication and Authorization

JWT authentication will be implemented
using Amazon Cognito and API Gateway.

The backend uses authenticated user IDs
to enforce user-level data isolation.

Public deployment is deferred until
authentication is configured.


## Authentication and Authorization

All task API routes are protected by an
Amazon API Gateway JWT authorizer.

| Property | Value |
|---|---|
| Authorizer | cloudtask-jwt-authorizer |
| Authorizer Type | JWT |
| Identity Source | $request.header.Authorization |
| Token Issuer | Amazon Cognito User Pool |
| Audience | Cognito App Client ID |
| Required Scope | cloudtask/tasks |

Clients must include a valid access token
in the Authorization header.

Authorization: Bearer ACCESS_TOKEN

### Authorization Error Responses

| Status Code | Description |
|---|---|
| 401 | Missing or invalid access token |
| 403 | Required OAuth scope is missing |
| 404 | Task does not exist or is not owned by the authenticated user |

### Endpoint Status

The default API endpoint is enabled after
JWT authorization is configured and deployed
for all task API routes.


## 7. CORS

- Allowed origin: http://localhost:5173
- Allowed headers: Authorization, Content-Type
- Allowed methods: GET, POST, PATCH, DELETE, OPTIONS
- Max age: 300 seconds
- Credentials: Disabled

## 8. Throttling

- Rate limit: 5 requests per second
- Burst limit: 10 requests

Throttling reduces excessive request traffic
but does not guarantee a spending limit.

## 9. Monitoring

- Service: Amazon CloudWatch Logs
- Log group: /aws/apigateway/cloudtask-api
- Retention: 7 days

Access logs record request metadata,
HTTP status codes, and response latency.

## 10. Test Results

| Test | Result |
|---|---|
| Route configuration | Pending |
| Lambda integration | Pending |
| Unauthenticated request | Pending |
| Authenticated CRUD requests | Pending |
| Cross-user authorization | Pending |

## 11. Future Improvements

- Configure Cognito User Pool.
- Configure JWT authorizer.
- Implement authenticated integration tests.
- Automate API deployment with Terraform.
