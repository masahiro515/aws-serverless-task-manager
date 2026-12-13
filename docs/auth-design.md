
# Authentication and Authorization Design

## 1. Overview

CloudTask uses Amazon Cognito for user authentication
and Amazon API Gateway JWT authorizers for API
access control.

The system enforces user-level data isolation
through AWS Lambda and Amazon DynamoDB.

## 2. Architecture

Browser / Client
    |
    | Authorization Code + PKCE
    v
Amazon Cognito User Pool
    |
    | Access Token
    v
Amazon API Gateway
    |
    | Verified JWT Claims
    v
AWS Lambda
    |
    | User-scoped database operations
    v
Amazon DynamoDB

## 3. Configuration

| Property | Value |
|---|---|
| User Pool | cloudtask-user-pool |
| App Client | cloudtask-web-client |
| Region | ap-southeast-2 |
| Feature Plan | Lite |
| Application Type | SPA |
| Login UI | Classic Hosted UI |
| OAuth Flow | Authorization Code + PKCE |
| Client Secret | None |
| Resource Server | cloudtask |
| Custom Scope | cloudtask/tasks |
| Self-service Registration | Disabled |
| MFA | Disabled during development |

## 4. Authentication Flow

1. The client generates a PKCE code verifier
   and code challenge.
2. The client redirects the user to Cognito.
3. The user authenticates using an email address
   and password.
4. Cognito returns an authorization code.
5. The client exchanges the authorization code
   for tokens using the PKCE code verifier.
6. The client sends an access token to API Gateway.
7. API Gateway validates the JWT and required scope.
8. Lambda receives verified JWT claims.

## 5. API Authorization

All task API routes require the
cloudtask/tasks OAuth scope.

| Method | Route | Authorization |
|---|---|---|
| GET | /tasks | JWT + Scope |
| POST | /tasks | JWT + Scope |
| GET | /tasks/{taskId} | JWT + Scope |
| PATCH | /tasks/{taskId} | JWT + Scope |
| DELETE | /tasks/{taskId} | JWT + Scope |

API Gateway validates:

- JWT signature
- Token issuer
- Audience or client ID
- Token expiration
- Required OAuth scope

ID tokens are rejected because they do not
contain the required API authorization scope.

## 6. User-Level Data Isolation

Lambda functions obtain the authenticated
user ID from the JWT sub claim.

The user ID is used as the DynamoDB
partition key.

| Key | Attribute |
|---|---|
| Partition Key | userId |
| Sort Key | taskId |

Users cannot specify another user's identity
through request parameters.

All task operations are scoped to the
authenticated user.

Requests for tasks that are not owned by the
authenticated user return HTTP 404.

This design mitigates Broken Object Level
Authorization (BOLA).

## 7. Token Management

- Access tokens are used for API requests.
- ID tokens represent user identity.
- Refresh tokens are used to obtain new tokens.
- Tokens must not be written to application logs.
- Credentials must not be committed to Git.
- Client secrets are not used by the SPA.

## 8. Security Controls

- OAuth 2.0 Authorization Code Grant
- PKCE with SHA-256
- OAuth state validation
- JWT signature validation
- Issuer and audience validation
- Token expiration validation
- OAuth scope validation
- User-level data isolation
- Least-privilege IAM execution roles
- Request parameter validation
- HTTPS communication with AWS endpoints

## 9. Integration Tests

The integration test script is located at:

tests/auth_test.py

The script uses two Cognito test users
to verify authentication, CRUD operations,
and user-level authorization.

| Test | Expected | Result |
|---|---|---|
| Missing token | 401 | Pending |
| Invalid token | 401 | Pending |
| User A login | Success | Pending |
| User B login | Success | Pending |
| Distinct user identities | Success | Pending |
| ID token rejection | 403 | Pending |
| Create own task | 201 | Pending |
| Read own task | 200 | Pending |
| Update own task | 200 | Pending |
| Verify updated status | DONE | Pending |
| List own tasks | 200 | Pending |
| Cross-user list isolation | Isolated | Pending |
| Cross-user retrieval | 404 | Pending |
| Cross-user update | 404 | Pending |
| Cross-user deletion | 404 | Pending |
| Verify task remains unchanged | Success | Pending |
| Delete own task | 204 | Pending |
| Read deleted task | 404 | Pending |

## 10. Design Decisions

### Authorization Code with PKCE

PKCE protects authorization codes against
interception and is suitable for public
clients such as single-page applications.

### Custom OAuth Scope

A dedicated API scope ensures that tokens
without API access permission are rejected.

### User-Level Authorization

Resource ownership is enforced by the backend
rather than relying on frontend restrictions.

### Least Privilege

Each Lambda function uses a dedicated IAM
execution role with only the required
DynamoDB operation permissions.

### Cost Optimization

Cognito Lite and Classic Hosted UI were
selected to avoid unnecessary advanced
authentication features.

## 11. Current Limitations

- Public user registration is disabled.
- Multi-factor authentication is not implemented.
- Frontend token lifecycle management is pending.
- Infrastructure is currently configured manually.

## 12. Future Improvements

- Implement React frontend authentication.
- Implement secure token lifecycle management.
- Enable controlled user registration.
- Implement TOTP-based MFA.
- Automate integration tests.
- Manage Cognito resources with Terraform.
