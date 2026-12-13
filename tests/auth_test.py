import hashlib
import json
import secrets
import time

from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlencode, urlparse, parse_qs
from urllib.request import Request, urlopen
from urllib.error import HTTPError


# ========================================
# Configuration
# ========================================

DOMAIN = "https://YOUR_DOMAIN.auth.ap-southeast-2.amazoncognito.com"
CLIENT_ID = "YOUR_APP_CLIENT_ID"
API_URL = "https://YOUR_API_ID.execute-api.ap-southeast-2.amazonaws.com"

REDIRECT_URI = "http://localhost:5173/callback"
SCOPE = "openid email cloudtask/tasks"


# ========================================
# OAuth 2.0 + PKCE
# ========================================

def login(label):

    verifier = secrets.token_urlsafe(64)
    state = secrets.token_urlsafe(32)

    challenge = base64.urlsafe_b64encode(
        hashlib.sha256(verifier.encode()).digest()
    ).decode().rstrip("=")

    result = {}

    class CallbackHandler(BaseHTTPRequestHandler):

        def log_message(self, *args):
            pass

        def do_GET(self):

            parsed = urlparse(self.path)

            if parsed.path != "/callback":
                self.send_error(404)
                return

            params = parse_qs(parsed.query)

            if params.get("state", [""])[0] != state:
                self.send_error(400, "Invalid state")
                return

            result.update(params)

            self.send_response(200)
            self.send_header(
                "Content-Type",
                "text/plain"
            )
            self.end_headers()

            self.wfile.write(
                b"Callback received. Return to the terminal."
            )

    params = {
        "client_id": CLIENT_ID,
        "response_type": "code",
        "redirect_uri": REDIRECT_URI,
        "scope": SCOPE,
        "state": state,
        "code_challenge": challenge,
        "code_challenge_method": "S256"
    }

    auth_url = (
        DOMAIN
        + "/oauth2/authorize?"
        + urlencode(params)
    )

    with HTTPServer(
        ("127.0.0.1", 5173),
        CallbackHandler
    ) as server:

        server.timeout = 1

        print(f"\nLogin as {label}")
        print(
            "Open this URL in a fresh "
            "private browser window:"
        )
        print(auth_url)

        deadline = time.monotonic() + 300

        while not result and time.monotonic() < deadline:
            server.handle_request()

    if "error" in result:
        raise RuntimeError(
            f"OAuth error: {result['error'][0]}"
        )

    if "code" not in result:
        raise RuntimeError(
            "Login failed or timed out"
        )

    data = urlencode({
        "grant_type": "authorization_code",
        "client_id": CLIENT_ID,
        "code": result["code"][0],
        "redirect_uri": REDIRECT_URI,
        "code_verifier": verifier
    }).encode()

    request = Request(
        DOMAIN + "/oauth2/token",
        data=data,
        headers={
            "Content-Type":
                "application/x-www-form-urlencoded"
        },
        method="POST"
    )

    with urlopen(request, timeout=30) as response:
        return json.load(response)


# ========================================
# JWT inspection for testing only
# ========================================

def get_token_sub(token):

    # Decode the payload only to compare test users.
    # Actual JWT validation is performed by API Gateway.

    payload = token.split(".")[1]

    payload += "=" * (-len(payload) % 4)

    claims = json.loads(
        base64.urlsafe_b64decode(payload)
    )

    return claims["sub"]


# ========================================
# API Client
# ========================================

def call_api(method, path, token=None, body=None):

    headers = {}

    if token:
        headers["Authorization"] = f"Bearer {token}"

    data = None

    if body is not None:

        headers["Content-Type"] = "application/json"

        data = json.dumps(body).encode()

    request = Request(
        API_URL + path,
        data=data,
        headers=headers,
        method=method
    )

    try:

        with urlopen(request, timeout=30) as response:

            status = response.status
            content = response.read()

    except HTTPError as error:

        status = error.code
        content = error.read()

    if not content:
        return status, {}

    try:
        return status, json.loads(content)

    except (ValueError, UnicodeError):
        return status, {}


# ========================================
# Test Utilities
# ========================================

def check(label, expected, result):

    status, body = result

    if status != expected:

        raise RuntimeError(
            f"FAIL: {label}: "
            f"expected {expected}, got {status}"
        )

    print(f"PASS: {label} ({status})")

    return body


def require(condition, label):

    if not condition:
        raise RuntimeError(f"FAIL: {label}")

    print(f"PASS: {label}")


# ========================================
# Integration Tests
# ========================================

def main():

    print("CloudTask Authentication Tests")
    print("=" * 40)

    # ------------------------------------
    # 1. Unauthenticated access
    # ------------------------------------

    check(
        "Missing token",
        401,
        call_api("GET", "/tasks")
    )

    check(
        "Invalid token",
        401,
        call_api(
            "GET",
            "/tasks",
            "invalid-token"
        )
    )

    # ------------------------------------
    # 2. Login as User A
    # ------------------------------------

    tokens_a = login("User A")

    token_a = tokens_a["access_token"]

    print("PASS: User A login")

    # ------------------------------------
    # 3. Login as User B
    # ------------------------------------

    print("\nClose all private browser windows.")

    input("Press Enter when ready for User B: ")

    tokens_b = login("User B")

    token_b = tokens_b["access_token"]

    print("PASS: User B login")

    require(
        get_token_sub(token_a) != get_token_sub(token_b),
        "User A and User B are different users"
    )

    # ------------------------------------
    # 4. Reject ID Token
    # ------------------------------------

    check(
        "Reject ID token",
        403,
        call_api(
            "GET",
            "/tasks",
            tokens_a["id_token"]
        )
    )

    # ------------------------------------
    # 5. Create task
    # ------------------------------------

    created = check(
        "Create task as User A",
        201,
        call_api(
            "POST",
            "/tasks",
            token_a,
            {
                "title": "Cognito integration test",
                "description": "Verify user isolation"
            }
        )
    )

    task_id = created["task"]["taskId"]

    path = "/tasks/" + task_id

    # ------------------------------------
    # 6. Read task
    # ------------------------------------

    check(
        "Read own task",
        200,
        call_api(
            "GET",
            path,
            token_a
        )
    )

    # ------------------------------------
    # 7. Update task
    # ------------------------------------

    check(
        "Update own task",
        200,
        call_api(
            "PATCH",
            path,
            token_a,
            {
                "status": "DONE"
            }
        )
    )

    updated = check(
        "Read updated task",
        200,
        call_api(
            "GET",
            path,
            token_a
        )
    )

    require(
        updated["task"]["status"] == "DONE",
        "Updated status is DONE"
    )

    # ------------------------------------
    # 8. List tasks as User A
    # ------------------------------------

    tasks_a = check(
        "List tasks as User A",
        200,
        call_api(
            "GET",
            "/tasks",
            token_a
        )
    )

    require(
        any(
            task["taskId"] == task_id
            for task in tasks_a["tasks"]
        ),
        "User A can list own task"
    )

    # ------------------------------------
    # 9. List tasks as User B
    # ------------------------------------

    tasks_b = check(
        "List tasks as User B",
        200,
        call_api(
            "GET",
            "/tasks",
            token_b
        )
    )

    require(
        not any(
            task["taskId"] == task_id
            for task in tasks_b["tasks"]
        ),
        "User B cannot list User A's task"
    )

    # ------------------------------------
    # 10. Cross-user access tests
    # ------------------------------------

    check(
        "Reject cross-user read",
        404,
        call_api(
            "GET",
            path,
            token_b
        )
    )

    check(
        "Reject cross-user update",
        404,
        call_api(
            "PATCH",
            path,
            token_b,
            {
                "status": "TODO"
            }
        )
    )

    check(
        "Reject cross-user delete",
        404,
        call_api(
            "DELETE",
            path,
            token_b
        )
    )

    unchanged = check(
        "Read task after cross-user attempts",
        200,
        call_api(
            "GET",
            path,
            token_a
        )
    )

    require(
        unchanged["task"]["status"] == "DONE",
        "Task remains unchanged"
    )

    # ------------------------------------
    # 11. Delete own task
    # ------------------------------------

    check(
        "Delete own task",
        204,
        call_api(
            "DELETE",
            path,
            token_a
        )
    )

    check(
        "Read deleted task",
        404,
        call_api(
            "GET",
            path,
            token_a
        )
    )

    print("\n" + "=" * 40)
    print("All authentication tests passed.")


if __name__ == "__main__":
    main()
