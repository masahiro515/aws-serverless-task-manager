
# Frontend Design

## 1. Overview

CloudTask provides a responsive web interface
for managing personal tasks securely.

The frontend is built with React, TypeScript,
and Vite.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Static type checking |
| Vite | Development and build tooling |
| react-oidc-context | Authentication state management |
| oidc-client-ts | OAuth 2.0 and OIDC integration |
| Fetch API | Backend communication |
| CSS | Responsive user interface |

## 3. Component Architecture

- App.tsx: Authentication and page switching.
- TaskList.tsx: Task management and API operations.
- TaskForm.tsx: Task creation and editing.
- auth.ts: Cognito authentication configuration.
- api.ts: HTTP communication and error handling.
- types.ts: Shared TypeScript data definitions.

## 4. Authentication

The frontend uses Amazon Cognito with the
OAuth 2.0 Authorization Code Grant and PKCE.

Tokens are stored in session storage.

Access tokens are included in the Authorization
header when calling the backend API.

## 5. Functional Requirements

- Sign in and sign out.
- Retrieve a list of personal tasks.
- Retrieve task details.
- Create tasks.
- Update tasks.
- Change task status.
- Delete tasks.
- Display task statistics.
- Display loading and error states.

## 6. Security Design

- Access tokens are used for API authorization.
- User identity is determined by validated JWT claims.
- User IDs are not supplied by the frontend.
- Client-side input validation is implemented.
- Server-side validation remains mandatory.
- User-specific component state is reset when
  the authenticated user changes.
- No AWS credentials or client secrets are
  embedded in the frontend.

## 7. Error Handling

The frontend handles HTTP errors, network failures,
and invalid input.

Task operations are locked while a request is
in progress to reduce duplicate submissions.

Deletion requires user confirmation.

The task list is refreshed after successful
create, update, and delete operations.

## 8. Known Limitations

- No pagination or advanced task filtering.
- No offline synchronization.
- No backend idempotency keys.
- No automated frontend test suite yet.
- Session storage remains accessible to
  JavaScript and requires XSS prevention.

## 9. Test Results

| Test Case | Result |
|---|---|
| Cognito sign-in | Pending |
| Cognito sign-out | Pending |
| Task list retrieval | Pending |
| Task creation | Pending |
| Task detail retrieval | Pending |
| Task update | Pending |
| Status update | Pending |
| Task deletion | Pending |
| Input validation | Pending |
| Duplicate submission prevention | Pending |
| Deletion cancellation | Pending |
| Network error handling | Pending |
| User data isolation | Pending |
| Responsive layout | Pending |
| ESLint | Pending |
| Production build | Pending |
| Production preview | Pending |
