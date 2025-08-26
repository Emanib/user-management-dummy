# User Client Documentation

## Overview

This project uses [Keycloak](https://www.keycloak.org/) for authentication, role management, and account handling.

---

## Authentication

- Users authenticate via Keycloak.
- Supports OAuth2 and OpenID Connect protocols.
- After login, Keycloak issues JWT tokens for API access.

### Login Flow

1. User is redirected to Keycloak login page.
2. Upon successful authentication, user is redirected back with a token.
3. The client uses this token for subsequent API requests.

---

## Roles

- Roles are managed in Keycloak.
- Assign roles to users or groups via the Keycloak admin console.
- The application checks user roles from the JWT token to authorize actions.

### Example Roles

- `user`: Basic access
- `admin`: Administrative privileges

---

## Accounts

- User accounts are created and managed in Keycloak.
- Profile information (name, email, etc.) is stored in Keycloak.
- Users can update their profile via the Keycloak account management portal.

---

## Keycloak Integration

- Configure Keycloak settings in the client application (`clientId`, `realm`, `auth-server-url`).
- Use Keycloak adapters or libraries for seamless integration.

---

## Useful Links

- [Keycloak Documentation](https://www.keycloak.org/documentation)
- [Keycloak Admin Console](http://localhost:8080/auth/admin/)
