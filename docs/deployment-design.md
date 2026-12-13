
# CloudTask - Deployment Design

## 1. Overview

CloudTask is a secure, serverless task management application
built on AWS.

The frontend is developed using React, TypeScript, and Vite
and is hosted on AWS Amplify Hosting.

The backend consists of Amazon API Gateway, AWS Lambda,
Amazon DynamoDB, and Amazon Cognito.

This document describes the production deployment
architecture, build configuration, environment variables,
security configuration, deployment procedures, testing
results, and operational considerations.

## 2. Objectives

The objectives of the deployment architecture are:

- Host the frontend using a managed AWS service.
- Provide secure HTTPS access to the application.
- Integrate the frontend with Amazon Cognito authentication.
- Enable secure communication with the backend API.
- Establish a repeatable deployment process.
- Minimize infrastructure management overhead.
- Maintain low operational costs.
- Prepare for future CI/CD and Infrastructure as Code.

## 3. Deployment Architecture

```mermaid
flowchart TD
    GitHub[GitHub Repository]
    CLI[AWS CLI / Manual Deployment]
    Amplify[AWS Amplify Hosting]
    Browser[User Browser / React SPA]
    Cognito[Amazon Cognito]
    APIGW[Amazon API Gateway]
    Lambda[AWS Lambda]
    DynamoDB[Amazon DynamoDB]
    CloudWatch[Amazon CloudWatch]

    GitHub -->|Source Code| Amplify
    CLI -->|StartJob RELEASE| Amplify
    Amplify -->|HTTPS / Static Assets| Browser
    Browser <-->|OAuth 2.0 / PKCE| Cognito
    Browser -->|HTTPS / Access Token| APIGW
    APIGW -->|JWT Authorization| Lambda
    Lambda -->|CRUD Operations| DynamoDB
    APIGW -.->|Access Logs| CloudWatch
    Lambda -.->|Application Logs| CloudWatch
```

The frontend is delivered as static assets through
AWS Amplify Hosting.

Authentication and API requests are performed directly
from the user's browser.

Amplify Hosting does not execute the backend business logic.

## 4. AWS Services

| Service | Responsibility |
|---|---|
| AWS Amplify Hosting | Frontend hosting and deployment |
| Amazon Cognito | User authentication and token issuance |
| Amazon API Gateway | HTTP API and JWT authorization |
| AWS Lambda | Backend business logic |
| Amazon DynamoDB | Task data storage |
| Amazon CloudWatch | Logging and monitoring |
| AWS IAM | Access control and permissions |
| AWS Budgets | Cost monitoring and budget alerts |

## 5. Deployment Environment

| Item | Configuration |
|---|---|
| Application Name | CloudTask |
| AWS Region | ap-southeast-2 (Sydney) |
| Hosting Service | AWS Amplify Hosting |
| Environment | Production |
| Source Control | GitHub |
| Repository | aws-serverless-task-manager |
| Branch | main |
| Application Type | Single Page Application (SPA) |
| Frontend Framework | React |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Package Manager | npm |
| Git Object Format | SHA-256 |

### 5.1 Production URL

```text
https://main.d1rvbztydgdukb.amplifyapp.com/
```

The application uses the default Amplify domain
with HTTPS enabled.

A custom domain is not required for the current
portfolio implementation.

## 6. Repository Structure

```text
aws-serverless-task-manager/
├── backend/
│   ├── list-tasks/
│   ├── create-task/
│   ├── get-task/
│   ├── update-task/
│   └── delete-task/
├── docs/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   └── tsconfig.json
├── tests/
├── amplify.yml
├── .gitignore
├── LICENSE
└── README.md
```

The frontend and backend source code are managed
within a single GitHub repository.

Amplify Hosting builds only the frontend application.

Backend AWS resources are managed separately.

## 7. Amplify Hosting Configuration

### 7.1 Application Configuration

| Item | Configuration |
|---|---|
| Application Name | cloudtask-frontend |
| Application ID | d1rvbztydgdukb |
| Git Provider | GitHub |
| Branch | main |
| Application Root | frontend |
| Install Command | npm ci |
| Build Command | npm run build |
| Build Output Directory | dist |
| Build Compute Type | Standard |
| Hosting Protocol | HTTPS |

### 7.2 Build Specification

The build configuration should be managed using
an amplify.yml file in the repository root.

The following is the proposed build specification.

```yaml
version: 1
applications:
  - appRoot: frontend
    frontend:
      buildPath: /
      phases:
        preBuild:
          commands:
            - node -v
            - npm --prefix frontend ci
        build:
          commands:
            - npm --prefix frontend run lint
            - npm --prefix frontend run build
      artifacts:
        baseDirectory: frontend/dist
        files:
          - '**/*'
```

The actual working Amplify build configuration
takes precedence until this specification has been
validated through a successful deployment.

### 7.3 Build Process

The intended build process consists of:

1. Retrieve source code from GitHub.
2. Prepare the build environment.
3. Install dependencies using npm ci.
4. Perform static code analysis using ESLint.
5. Compile TypeScript and build the React application.
6. Generate static files in the dist directory.
7. Publish the generated artifacts to Amplify Hosting.

Using npm ci ensures that dependencies are installed
according to the committed package-lock.json file.

### 7.4 Build Artifacts

The generated frontend artifacts include:

- HTML files
- JavaScript bundles
- CSS files
- Static assets

The build output directory is:

```text
frontend/dist/
```

The generated artifacts are deployed to Amplify Hosting.

The dist and node_modules directories are excluded
from Git version control.

## 8. Environment Variables

### 8.1 Environment Variable Configuration

Environment variables are configured separately
for local development and production.

Local development uses:

```text
frontend/.env.local
```

Production uses the environment variable configuration
provided by AWS Amplify Hosting.

### 8.2 Environment Variable Definitions

| Variable | Description |
|---|---|
| AMPLIFY_MONOREPO_APP_ROOT | Frontend application root |
| VITE_COGNITO_AUTHORITY | Cognito user pool issuer URL |
| VITE_COGNITO_CLIENT_ID | Cognito SPA app client ID |
| VITE_COGNITO_DOMAIN | Cognito Hosted UI domain |
| VITE_COGNITO_SCOPE | OAuth 2.0 scopes |
| VITE_API_URL | API Gateway endpoint URL |

The actual variable names and values must match
the frontend authentication and API configuration.

### 8.3 Configuration Examples

```dotenv
AMPLIFY_MONOREPO_APP_ROOT=frontend

VITE_COGNITO_AUTHORITY=https://cognito-idp.ap-southeast-2.amazonaws.com/USER_POOL_ID

VITE_COGNITO_CLIENT_ID=APP_CLIENT_ID

VITE_COGNITO_DOMAIN=https://COGNITO_DOMAIN.auth.ap-southeast-2.amazoncognito.com

VITE_COGNITO_SCOPE=openid email profile CUSTOM_SCOPES

VITE_API_URL=https://API_ID.execute-api.ap-southeast-2.amazonaws.com
```

The placeholder values must be replaced with the
actual AWS resource configuration.

The OAuth scope configuration must match the scopes
defined in the Cognito app client and API Gateway.

### 8.4 Environment Variable Formatting

Environment variable values entered directly into
the Amplify Hosting console must not contain
unnecessary quotation marks.

Correct:

```text
openid email profile
```

Incorrect:

```text
"openid email profile"
```

Quotation marks may be interpreted as part of the
actual environment variable value.

This can cause authentication failures or invalid URLs.

Vite embeds frontend environment variables into
the generated JavaScript bundles during the build.

A new deployment is required after changing
production environment variables.

### 8.5 Environment Variable Security

Variables prefixed with VITE_ are exposed to
the client-side application.

They must not contain confidential information.

The following information must never be included:

- AWS access keys
- AWS secret access keys
- Cognito client secrets
- User passwords
- Access tokens
- ID tokens
- Refresh tokens
- Private API credentials

Cognito app client IDs, issuer URLs, OAuth scopes,
and API endpoint URLs are public configuration values
and must not be treated as authentication secrets.

## 9. Authentication Configuration

### 9.1 Authentication Architecture

CloudTask uses Amazon Cognito for user authentication.

The frontend uses the Authorization Code Flow
with Proof Key for Code Exchange (PKCE).

The SPA app client does not use a client secret.

### 9.2 Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant SPA as React Application
    participant Cognito as Amazon Cognito
    participant API as API Gateway
    participant Lambda as AWS Lambda

    User->>SPA: Select Sign in
    SPA->>Cognito: Authorization Request with PKCE
    Cognito->>User: Display Login Page
    User->>Cognito: Enter Credentials
    Cognito->>SPA: Redirect with Authorization Code
    SPA->>Cognito: Exchange Code and Code Verifier
    Cognito->>SPA: Return Tokens
    SPA->>API: Request with Access Token
    API->>API: Validate JWT and Required Scopes
    API->>Lambda: Forward Authorized Request
    Lambda->>API: Return Response
    API->>SPA: Return API Response
```

### 9.3 Allowed Callback URLs

Local development:

```text
http://localhost:5173/
```

Production:

```text
https://main.d1rvbztydgdukb.amplifyapp.com/
```

### 9.4 Allowed Sign-out URLs

Local development:

```text
http://localhost:5173/
```

Production:

```text
https://main.d1rvbztydgdukb.amplifyapp.com/
```

The configured callback and sign-out URLs must
match the URLs used by the frontend application.

Differences in protocol, hostname, path, or trailing
slash may cause redirect errors.

Existing callback URLs required for integration
testing should be retained when necessary.

### 9.5 OAuth Configuration

| Item | Configuration |
|---|---|
| Application Type | Single Page Application |
| OAuth Grant Type | Authorization Code Grant |
| PKCE | Enabled |
| Client Secret | Not used |
| Identity Provider | Amazon Cognito User Pool |
| Token for API Requests | Access Token |
| API Authorization | JWT Authorizer |
| API Permissions | Custom OAuth Scopes |

## 10. API Gateway Integration

The frontend communicates with the backend through
Amazon API Gateway using HTTPS.

### 10.1 API Routes

| Method | Route | Operation |
|---|---|---|
| GET | /tasks | List tasks |
| POST | /tasks | Create a task |
| GET | /tasks/{taskId} | Retrieve a task |
| PUT | /tasks/{taskId} | Update a task |
| DELETE | /tasks/{taskId} | Delete a task |

The deployed API route definitions in api-design.md
are the authoritative configuration.

### 10.2 API Authentication

All CRUD routes require JWT authorization.

The frontend includes the Cognito access token
in the Authorization header.

```http
Authorization: Bearer ACCESS_TOKEN
```

API Gateway validates the JWT and checks the
required OAuth scopes before invoking Lambda.

Lambda obtains the authenticated user ID from
the JWT claims.

The user ID is used to restrict access to
the user's own DynamoDB records.

### 10.3 CORS Configuration

The API Gateway CORS configuration must allow
the required frontend origins.

| Item | Configuration |
|---|---|
| Development Origin | http://localhost:5173 |
| Production Origin | https://main.d1rvbztydgdukb.amplifyapp.com |
| Allowed Methods | GET, POST, PUT, DELETE, OPTIONS |
| Allowed Headers | Authorization, Content-Type |
| Allow Credentials | Not required for bearer token requests |

The production origin must not contain a trailing slash.

The configured methods must match the deployed API routes.

CORS should be restricted to the required origins
instead of allowing arbitrary websites.

CORS is a browser security mechanism and does not
replace API authentication or authorization.

## 11. SPA Routing

CloudTask is a Single Page Application.

If client-side routing is introduced, Amplify Hosting
must return index.html for application routes
that do not correspond to static files.

A 200 rewrite rule can be used for this purpose.

The rewrite configuration must preserve access
to JavaScript, CSS, images, and other static assets.

The current authentication callback uses the
application root URL.

Additional rewrite rules should be introduced
only when required by the frontend routing design.

## 12. Deployment Strategy

### 12.1 Intended Automatic Deployment

The original deployment strategy was to use
Amplify Hosting's GitHub integration.

The intended workflow was:

```mermaid
flowchart TD
    A[Developer Updates Source Code]
    B[Git Commit]
    C[Git Push to main]
    D[GitHub Webhook]
    E[Amplify Build]
    F[Production Deployment]

    A --> B --> C --> D --> E --> F
```

However, automatic deployment currently fails
when Amplify receives an explicit SHA-256 commit ID.

### 12.2 Current Deployment Strategy

The current workaround is to initiate deployments
using the AWS CLI with the RELEASE job type.

```mermaid
flowchart TD
    A[Developer Updates Source Code]
    B[Local Lint and Build]
    C[Git Commit]
    D[Git Push to main]
    E[AWS CLI StartJob RELEASE]
    F[Amplify Build from Latest Branch Revision]
    G[Production Deployment]
    H[Production Verification]

    A --> B --> C --> D --> E --> F --> G --> H
```

This approach allows the existing SHA-256 repository
and AWS infrastructure to be retained.

Automatic builds should remain disabled until
the compatibility issue is resolved or an alternative
CI/CD pipeline has been validated.

## 13. Deployment Procedure

### 13.1 Local Validation

Navigate to the frontend directory.

```bash
cd frontend
npm ci
npm run lint
npm run build
```

Confirm that linting and building complete successfully.

Return to the repository root.

```bash
cd ..
```

### 13.2 Commit and Push

Review the local changes.

```bash
git status
git diff
```

Stage the intended files.

```bash
git add frontend/
```

Review the staged changes.

```bash
git diff --cached --stat
```

Create a commit and push it to GitHub.

```bash
git commit -m "Update CloudTask frontend"
git push origin main
```

### 13.3 Verify the GitHub Revision

```bash
git rev-parse HEAD
git ls-remote origin refs/heads/main
```

Confirm that the expected revision has been
pushed to the main branch.

### 13.4 Disable Automatic Builds

The following command disables automatic builds
for the main branch.

```bash
aws amplify update-branch \
  --app-id d1rvbztydgdukb \
  --branch-name main \
  --no-enable-auto-build \
  --region ap-southeast-2
```

Verify the configuration.

```bash
aws amplify get-branch \
  --app-id d1rvbztydgdukb \
  --branch-name main \
  --region ap-southeast-2 \
  --query 'branch.enableAutoBuild'
```

Expected result:

```text
false
```

Disabling automatic builds does not remove
the existing production deployment.

### 13.5 Start a Production Deployment

Execute the following command using AWS CloudShell
or an appropriately authenticated AWS CLI environment.

```bash
aws amplify start-job \
  --app-id d1rvbztydgdukb \
  --branch-name main \
  --job-type RELEASE \
  --region ap-southeast-2
```

The RELEASE job type starts a deployment using
the latest revision of the connected branch.

Avoid pushing additional changes while the intended
release revision is being deployed.

### 13.6 Verify Deployment Status

```bash
aws amplify list-jobs \
  --app-id d1rvbztydgdukb \
  --branch-name main \
  --region ap-southeast-2 \
  --max-items 5 \
  --query 'jobSummaries[].{Job:jobId,Status:status,Commit:commitId}' \
  --output table
```

Expected successful status:

```text
SUCCEED
```

### 13.7 Production Verification

After a successful deployment, verify:

- The production URL is accessible.
- The latest frontend changes are displayed.
- Cognito sign-in works correctly.
- Authentication redirects return to the production URL.
- Task CRUD operations work correctly.
- User data remains isolated.
- Sign-out works correctly.
- No unexpected browser console errors occur.

## 14. Security Design

### 14.1 Transport Security

HTTPS is used for:

- Frontend application delivery
- Cognito authentication
- OAuth token exchange
- API Gateway requests

### 14.2 Authentication and Authorization

The application uses:

- Amazon Cognito user authentication
- OAuth 2.0 Authorization Code Flow
- PKCE
- JWT access tokens
- API Gateway JWT Authorizer
- Custom OAuth scopes
- User-level data isolation

### 14.3 IAM Security

Each Lambda function uses a dedicated execution role.

The roles follow the principle of least privilege.

| Lambda Function | Required DynamoDB Permission |
|---|---|
| cloudtask-list-tasks | dynamodb:Query |
| cloudtask-create-task | dynamodb:PutItem |
| cloudtask-get-task | dynamodb:GetItem |
| cloudtask-update-task | dynamodb:UpdateItem |
| cloudtask-delete-task | dynamodb:DeleteItem |

Each function also requires the necessary
CloudWatch Logs permissions.

The frontend does not contain AWS credentials
and does not access DynamoDB directly.

### 14.4 Production Security Controls

| Control | Configuration / Target |
|---|---|
| HTTPS | Enabled |
| Cognito Client Secret | Not used |
| PKCE | Enabled |
| JWT Authorization | Required for CRUD routes |
| Custom OAuth Scopes | Configured |
| API Throttling | Configured |
| CORS | Restricted to required origins |
| Lambda Function URLs | Disabled |
| IAM Execution Roles | Separated by function |
| User Data Isolation | Implemented |
| Secrets in GitHub | Prohibited |
| Public Self-registration | Disable when not required |

Public self-registration should be restricted
during portfolio operation to reduce unnecessary
resource consumption and unauthorized usage.

## 15. Cost Management

### 15.1 Cost Objectives

CloudTask is designed as a low-cost
serverless portfolio application.

The target monthly AWS operating cost is:

```text
JPY 500 or less
```

This is a cost management target,
not a guaranteed spending limit.

### 15.2 Potential Cost Components

| Service | Cost Component |
|---|---|
| Amplify Hosting | Build duration, storage, data transfer |
| Amazon Cognito | Monthly active users and authentication features |
| API Gateway | API requests and data transfer |
| AWS Lambda | Invocations and execution duration |
| DynamoDB | Read/write requests and storage |
| CloudWatch | Logs, metrics, alarms, and dashboards |

### 15.3 Cost Optimization

The following measures are used or recommended:

- Use static frontend hosting.
- Use serverless backend services.
- Use DynamoDB on-demand capacity mode.
- Restrict unnecessary API traffic.
- Configure API Gateway throttling.
- Use limited CloudWatch Logs retention.
- Disable failing automatic deployment jobs.
- Avoid unnecessary AWS resources.
- Review AWS usage and billing regularly.

### 15.4 Budget Monitoring

AWS Budgets is used to monitor AWS spending
and provide budget notifications.

The configured budget alert threshold is USD 3.

AWS Budgets does not automatically prevent
additional AWS charges.

Actual costs must be reviewed through
AWS Billing and Cost Management.

## 16. Monitoring and Logging

The following services provide operational
information for the application.

| Component | Monitoring Method |
|---|---|
| Amplify Hosting | Deployment history and build logs |
| API Gateway | CloudWatch access logs |
| AWS Lambda | CloudWatch application logs |
| DynamoDB | CloudWatch service metrics |
| AWS Costs | AWS Budgets and Billing |

Additional monitoring will be implemented
during Phase 09.

Planned improvements include:

- CloudWatch dashboards
- CloudWatch alarms
- API error rate monitoring
- Lambda error monitoring
- Performance monitoring
- SNS notifications
- Operational troubleshooting procedures

## 17. Testing

### 17.1 Local Development Testing

| Test Case | Result |
|---|---|
| Frontend application startup | PASS |
| Cognito sign-in | PASS |
| Access token acquisition | PASS |
| Sign-out | PASS |
| API integration | PASS |
| ESLint validation | PASS |
| Production build | PASS |

### 17.2 Backend Integration Testing

| Test Case | Result |
|---|---|
| Unauthenticated API access rejected | PASS |
| Invalid JWT rejected | PASS |
| ID token rejected for protected API access | PASS |
| Access token accepted | PASS |
| Task creation | PASS |
| Task retrieval | PASS |
| Task update | PASS |
| Task deletion | PASS |
| User-level task list isolation | PASS |
| Unauthorized access to another user's task rejected | PASS |
| Invalid input rejected | PASS |

These results were verified during the backend
and authentication implementation phases.

### 17.3 Production Environment Testing

| Test Case | Result |
|---|---|
| Amplify Hosting deployment | PASS |
| Production application access | PASS |
| Cognito authentication | PASS |
| Production authentication redirect | PASS |
| Production application functionality | PASS |
| HEAD-based deployment | PASS |
| GitHub automatic deployment | FAIL |

The production application has been successfully
deployed and functionally tested.

Detailed production regression testing will be
performed during Phase 09.

### 17.4 Pending Verification

| Test Case | Status |
|---|---|
| Repository-managed amplify.yml deployment | PENDING |
| Automatic build disablement | PENDING VERIFICATION |
| Alternative CI/CD pipeline | PLANNED |
| CloudWatch alarm notifications | PLANNED |
| System performance testing | PLANNED |
| Final production security review | PENDING |
| Monthly operating cost verification | PENDING |

## 18. Troubleshooting

### 18.1 Amplify Gen 3 Deployment Failure

#### Symptoms

The initial deployment using the newer
Amplify deployment experience failed with
the following error:

```text
Request encountered an internal error.
Try again later or report the issue to AWS Support.
```

The deployment failed during source processing
or build initialization.

Detailed build logs were unavailable.

#### Investigation

- Reviewed GitHub repository access permissions.
- Verified the source repository and branch.
- Reviewed the frontend build configuration.
- Retried manual and automatic deployments.

#### Resolution

Migrated the frontend deployment to
traditional AWS Amplify Hosting.

The production frontend was successfully deployed
using traditional Amplify Hosting.

The exact root cause of the initial deployment
failure was not conclusively identified.

### 18.2 Cognito Redirect Mismatch

#### Symptoms

Amazon Cognito returned the following error:

```text
redirect_mismatch
```

#### Cause

The production redirect configuration did not
match the callback URL expected by Cognito.

#### Resolution

- Reviewed the Cognito app client configuration.
- Corrected the production callback URL.
- Reviewed the frontend redirect configuration.
- Reviewed the production sign-out URL.
- Redeployed the frontend application.

#### Result

Production authentication redirects were
successfully verified.

### 18.3 Frontend Authentication Failure

#### Symptoms

The frontend displayed:

```text
Authentication failed. Please sign in again.
```

#### Investigation

- Reviewed the Cognito authority URL.
- Reviewed the Cognito app client ID.
- Reviewed the Hosted UI domain.
- Reviewed the OAuth scopes.
- Reviewed production environment variables.
- Investigated unnecessary quotation marks
  in environment variable values.

#### Resolution

Reviewed and corrected the production
authentication configuration.

Environment variable values entered into the
Amplify console should not contain unnecessary
quotation marks.

The frontend was redeployed and production
authentication was successfully verified.

The exact contribution of each configuration
change was not independently verified.

### 18.4 CORS Error

#### Symptoms

The browser blocked API requests with
the following error:

```text
No 'Access-Control-Allow-Origin' header
is present on the requested resource.
```

#### Investigation

Reviewed the API Gateway CORS configuration
and browser preflight requests.

#### Resolution

Corrected the CORS configuration to support
the required frontend origin, HTTP methods,
and request headers.

#### Result

Frontend API communication was restored.

## 19. Known Issues and Workarounds

### 19.1 SHA-256 Repository Compatibility

#### Issue

Automatic deployments triggered by GitHub pushes
fail with the following error:

```text
CustomerError: Invalid COMMIT_ID provided
```

The failure occurs before the normal
frontend build commands are executed.

#### Investigation

The following items were verified:

- GitHub pushes completed successfully.
- The repository uses the SHA-256 object format.
- SHA-256 commit IDs contain 64 hexadecimal characters.
- Amplify jobs referencing HEAD completed successfully.
- Amplify jobs referencing explicit SHA-256 commit IDs failed.

The repository object format was confirmed using:

```bash
git rev-parse --show-object-format
```

Result:

```text
sha256
```

#### Deployment Job Analysis

| Job ID | Commit Reference | Result |
|---|---|---|
| 1 | HEAD | SUCCEED |
| 2 | SHA-256 commit ID | FAILED |
| 3 | SHA-256 commit ID | FAILED |
| 4 | SHA-256 commit ID | FAILED |
| 5 | SHA-256 commit ID | FAILED |
| 6 | HEAD | SUCCEED |
| 7 | HEAD | SUCCEED |
| 8 | SHA-256 commit ID | FAILED |
| 9 | SHA-256 commit ID | FAILED |

Summary:

| Deployment Method | Attempts | Successful | Success Rate |
|---|---:|---:|---:|
| HEAD-based deployment | 3 | 3 | 100% |
| Explicit SHA-256 commit ID | 6 | 0 | 0% |

#### Suspected Root Cause

A compatibility issue between SHA-256 Git
repositories and Amplify Hosting's handling
of explicit commit IDs.

The observed behavior strongly supports
this hypothesis.

However, the underlying AWS implementation
and official SHA-256 support status have not
been conclusively verified.

#### Temporary Workaround

- Retain the existing SHA-256 GitHub repository.
- Retain the existing AWS infrastructure.
- Disable Amplify automatic builds.
- Initiate deployments using AWS CLI StartJob
  with the RELEASE job type.
- Verify each production deployment manually.

#### Planned Resolution

Implement an alternative CI/CD pipeline using
GitHub Actions and AWS IAM OIDC authentication
during Phase 10.

This approach is subject to verification of:

- GitHub Actions SHA-256 repository compatibility.
- AWS IAM OIDC provider availability.
- IAM role creation permissions.
- Amplify StartJob permissions.
- Reliable deployment status verification.

## 20. Rollback Strategy

If a production deployment introduces
an application error, restore a known
working frontend revision.

The preferred rollback procedure is:

1. Identify the problematic Git commit.
2. Review the previous working revision.
3. Revert the problematic commit.
4. Push the revert commit to GitHub.
5. Start a new RELEASE deployment.
6. Verify production functionality.

Example:

```bash
git revert COMMIT_ID
git push origin main
```

Start the deployment:

```bash
aws amplify start-job \
  --app-id d1rvbztydgdukb \
  --branch-name main \
  --job-type RELEASE \
  --region ap-southeast-2
```

Using git revert preserves the Git commit history.

Re-deploying an older Amplify job may be affected
by the SHA-256 compatibility issue.

This rollback strategy applies to frontend
application changes only.

Backend infrastructure and database recovery
require separate procedures.

## 21. Future Improvements

### Phase 09 - Monitoring and System Testing

- Implement CloudWatch dashboards.
- Configure CloudWatch alarms.
- Configure SNS notifications.
- Analyze application and API logs.
- Perform system integration testing.
- Perform security testing.
- Review production operating costs.
- Create operational documentation.

### Phase 10 - Infrastructure as Code and CI/CD

- Introduce Terraform.
- Define AWS resources using Infrastructure as Code.
- Review existing AWS resource import requirements.
- Implement GitHub Actions workflows.
- Configure AWS IAM OIDC authentication.
- Implement least-privilege deployment permissions.
- Automate frontend linting and build validation.
- Automate Amplify deployment initiation.
- Verify deployment results automatically.
- Resolve or bypass the SHA-256 compatibility issue.

### Phase 11 - Portfolio Finalization

- Finalize the system architecture diagram.
- Update the project README.
- Document technical design decisions.
- Document troubleshooting experience.
- Document security and cost considerations.
- Publish the completed project portfolio.

## 22. Conclusion

CloudTask has been successfully deployed as
a serverless web application using AWS Amplify Hosting.

The production environment integrates:

- React and TypeScript frontend
- Amazon Cognito authentication
- Amazon API Gateway
- AWS Lambda
- Amazon DynamoDB
- Amazon CloudWatch

Production authentication and application
functionality have been successfully verified.

A suspected compatibility issue between
SHA-256 Git repositories and Amplify Hosting
prevents the intended automatic deployment workflow.

A HEAD-based deployment workaround has been
successfully demonstrated.

Future development will focus on operational
monitoring, system testing, Infrastructure as Code,
and secure CI/CD automation.
