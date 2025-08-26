

// src/auth/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as jwksRsa from 'jwks-rsa';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // audience: ['eman-realm', 'master-realm', 'account'],
      audience: 'account', // clientId from Keycloak
      issuer: 'http://localhost:8080/realms/eman', // Keycloak realm
      algorithms: ['RS256'],
      secretOrKeyProvider: jwksRsa.passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri: 'http://localhost:8080/realms/eman/protocol/openid-connect/certs',
      }),
    });
  }

  async validate(payload: any) {
      console.log('Decoded Keycloak token:', payload);
  const realmRoles = payload.realm_access?.roles || [];
  const clientRoles = payload.resource_access?.nestdummy?.roles || [];

  const allRoles = [...realmRoles, ...clientRoles];
    return {
    ...payload,
    roles: allRoles,
  };
  }
}


// import { Injectable } from '@nestjs/common';
// import { PassportStrategy } from '@nestjs/passport';
// import { ExtractJwt, Strategy } from 'passport-jwt';
// import { ConfigService } from '@nestjs/config';

// @Injectable()
// export class JwtStrategy extends PassportStrategy(Strategy) {
//   constructor(config: ConfigService) {
//     const jwtSecret = config.get<string>('JWT_ACCESS_SECRET');
//     if (!jwtSecret) {
//       throw new Error('JWT_ACCESS_SECRET is not defined in configuration');
//     }
//     super({
//       jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//       ignoreExpiration: false,
//       secretOrKey: jwtSecret,
//     });
//   }
//   async validate(payload: any) {
//     // returned object becomes req.user
//     return { sub: payload.sub, email: payload.email, role: payload.role };
//   }
// }

