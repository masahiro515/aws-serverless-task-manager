
import { useState } from "react";
import { useAuth } from "react-oidc-context";

import { cognitoLogoutUrl } from "./auth";
import TaskList from "./components/TaskList";

import "./App.css";

function App() {
  const auth = useAuth();
  const [actionError, setActionError] = useState("");

  async function signIn() {
    setActionError("");

    try {
      await auth.signinRedirect();
    } catch {
      setActionError("Unable to start sign-in.");
    }
  }

  async function signOut() {
    setActionError("");

    try {
      await auth.removeUser();
      window.location.assign(cognitoLogoutUrl());
    } catch {
      setActionError("Unable to complete sign-out.");
    }
  }

  if (auth.isLoading || auth.activeNavigator) {
    return (
      <div className="center-screen">
        <p>Loading CloudTask...</p>
      </div>
    );
  }

  if (!auth.isAuthenticated || auth.user?.expired) {
    return (
      <div className="center-screen">
        <div className="login-card">
          <div className="logo">CT</div>

          <h1>CloudTask</h1>

          <p className="muted">
            A secure, cloud-native task manager.
          </p>

          {(auth.error || actionError) && (
            <p className="error" role="alert">
              {actionError ||
                "Authentication failed. Please sign in again."}
            </p>
          )}

          <button
            className="primary-button"
            onClick={() => void signIn()}
          >
            Sign in
          </button>

          <p className="login-footer">
            Secured by Amazon Cognito
          </p>
        </div>
      </div>
    );
  }

  const user = auth.user;

  if (!user?.access_token) {
    return (
      <div className="center-screen">
        <p>Unable to obtain an access token.</p>

        <button onClick={() => void signOut()}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <>
      <header className="app-header">
        <div className="brand">
          <div className="logo small">CT</div>
          <strong>CloudTask</strong>
        </div>

        <div className="account">
          <span>
            {user.profile.email || "Signed-in user"}
          </span>

          <button
            className="secondary-button"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        </div>
      </header>

      {actionError && (
        <p className="error" role="alert">
          {actionError}
        </p>
      )}

      <TaskList
        key={user.profile.sub}
        token={user.access_token}
      />
    </>
  );
}

export default App;
