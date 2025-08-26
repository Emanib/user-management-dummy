// pages/api/auth/[...nextauth].ts
import NextAuth, { Session } from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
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
if (account) {
token.accessToken = account.access_token;
   token.idToken = account.id_token;
}
console.log("Jwt",account )
// surface selected profile claims if you need them in session
if (profile) {
token.sub = profile.sub; // Keycloak user id
token.email = profile.email;
token.name = profile.name ?? profile.preferred_username;
}
return token;
},
async session({ session, token }: any) {
session.accessToken = token.accessToken;
session.idToken = token.idToken; // 🔑 Make sure to expose it to the session as well

session.user = {
...session.user,
sub: token.sub,
email: token.email,
name: token.name,
};
return session;
},
},
});
