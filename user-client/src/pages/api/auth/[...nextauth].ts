// pages/api/auth/[...nextauth].ts
import NextAuth, { Session } from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";
import { jwtDecode } from "jwt-decode";
declare module "next-auth" {
  interface Session {
    accessToken?: string;
  }
}
// Define a helper function to refresh the token
async function refreshAccessToken(token: JWT) {
  try {
    const url = `http://localhost:8080/realms/eman/protocol/openid-connect/token`;

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      method: "POST",
      body: new URLSearchParams({
        client_id: process.env.KEYCLOAK_CLIENT_ID || "",
        client_secret: process.env.KEYCLOAK_CLIENT_SECRET || "",
        grant_type: "refresh_token",
        refresh_token: token.refreshToken ? String(token.refreshToken) : "",
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    // Return the new tokens and their expiration time
    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken, // Fall back to the original refresh token if a new one isn't provided
    };
  } catch (error) {
    console.error("Error refreshing access token:", error);
    // Return an error to force the user to sign in again
    return { ...token, error: "RefreshAccessTokenError" as const };
  }
}
export default NextAuth({
  providers: [
    KeycloakProvider({
      clientId: process.env.KEYCLOAK_CLIENT_ID,
      clientSecret: process.env.KEYCLOAK_CLIENT_SECRET,
      issuer: "http://localhost:8080/realms/eman",
      authorization: { params: { scope: "openid profile email" } },
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }: any) {
      // 🔑 Scenario 1: Initial sign-in. `account` is present.
      if (account) {
        token.accessToken = account.access_token;
        token.idToken = account.id_token;
        token.refreshToken = account.refresh_token;
        token.accessTokenExpires = account.expires_at * 1000;

        try {
          const decodedToken = jwtDecode(account.access_token) as {
            resource_access?: { [key: string]: { roles: string[] } };
          };
          const clientRoles = decodedToken.resource_access?.['eman_98']?.roles || [];
          token.roles = clientRoles;
        } catch (error) {
          console.error("Failed to decode token on sign-in:", error);
          token.roles = [];
        }

        token.sub = profile.sub;
        token.email = profile.email;
        token.name = profile.name ?? profile.preferred_username;

        console.log("Initial sign-in: Token populated.");
        return token;
      }

      // ----------------------------------------------------------------------------------------------------
      // 🔑 Scenario 2: Subsequent access. `account` is NOT present.
      // The `jwt` callback is called again on session refresh.
      if (Date.now() < (token.accessTokenExpires as number)) {
        console.log("Token is still valid, no refresh needed.");
        return token;
      }

      console.log("Access token expired, attempting to refresh...");
      return refreshAccessToken(token);
    },
    // The session callback remains the same
     async session({ session, token }: any) {
      if (token.error) {
        session.error = token.error;
      }
      session.accessToken = token.accessToken;
      session.idToken = token.idToken;

      session.user = {
        ...session.user,
        sub: token.sub,
        email: token.email,
        name: token.name,
        roles: token.roles,
      };
      return session;
    },

  },
});
