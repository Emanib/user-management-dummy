/* eslint-disable prettier/prettier */
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../../decorators/roles/roles.decorator';
import { Role } from '../../enums/enum.role';

export interface KeycloakTokenParsed {
  exp?: number;
  iat?: number;
  auth_time?: number;
  jti?: string;
  iss?: string;
  aud?: string | string[];
  sub?: string;
  typ?: string;
  azp?: string;
  nonce?: string;
  session_state?: string;
  acr?: string;

  // User info
  email?: string;
  preferred_username?: string;
  given_name?: string;
  family_name?: string;

  // Roles
  realm_access?: {
    roles: string[];
  };

  resource_access?: {
    [client: string]: {
      roles: string[];
    };
  };

  scope?: string;
}
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(ctx: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ])|| [];
   if (requiredRoles.length === 0) return true;
    const request = ctx.switchToHttp().getRequest();
    const user: KeycloakTokenParsed = request.user;
     if (!user || !user.resource_access) {
      return false; // No resource roles found
    }

    // Replace `your-client-id` with the actual client ID from Keycloak
    const clientRoles = user.resource_access['eman_98']?.roles || [];

    // Check if the user has any of the required roles
    const hasRequiredRole = requiredRoles.some(requiredRole =>
      clientRoles.includes(requiredRole.toLowerCase())
    );
    console.log("user client roles", clientRoles)

    return hasRequiredRole;

  }
}
