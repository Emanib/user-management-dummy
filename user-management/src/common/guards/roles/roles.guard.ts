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
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ])|| [];
   if (required.length === 0) return true;
    const request = ctx.switchToHttp().getRequest();
    const user: KeycloakTokenParsed = request.user;
  return required.some(role => user.realm_access?.roles?.includes(role));;
  }
}
