
import { WebStorageStateStore } from "oidc-client-ts";
import type { AuthProviderProps } from "react-oidc-context";

export const authConfig: AuthProviderProps = {
  authority: import.meta.env.VITE_COGNITO_AUTHORITY,

  client_id: import.meta.env.VITE_COGNITO_CLIENT_ID,

  // redirect_uri: `${window.location.origin}/callback`,
  redirect_uri: `${window.location.origin}/`,

  response_type: "code",

  scope: import.meta.env.VITE_COGNITO_SCOPE,

  automaticSilentRenew: true,

  loadUserInfo: false,

  userStore: new WebStorageStateStore({
    store: window.sessionStorage,
  }),

  onSigninCallback: () => {
    window.history.replaceState(
      {},
      document.title,
      "/"
    );
  },
};

export const cognitoLogoutUrl = () => {
  const domain = import.meta.env.VITE_COGNITO_DOMAIN;

  const params = new URLSearchParams({
    client_id: import.meta.env.VITE_COGNITO_CLIENT_ID,
    logout_uri: `${window.location.origin}/`,
  });

  return `${domain}/logout?${params.toString()}`;
};
