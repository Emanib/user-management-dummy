
import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategies/jwt.strategy/jwt.strategy';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../prisma/prisma.module';
@Module({
   imports: [PassportModule.register({ defaultStrategy: 'jwt' }),  PrismaModule ],
  controllers: [AuthController],
  providers: [JwtStrategy],
  exports: [PassportModule],// so guards can be used elsewhere
})
export class AuthModule {}

// import { Module } from '@nestjs/common';
// import { JwtModule } from '@nestjs/jwt';
// import { PassportModule } from '@nestjs/passport';
// import { AuthService } from './auth.service';
// import { AuthController } from './auth.controller';
// import { UsersModule } from '../users/users.module';
// import { LocalStrategy } from './strategies/local.strategy/local.strategy';
// import { JwtStrategy } from './strategies/jwt.strategy/jwt.strategy';

// @Module({
//   imports: [UsersModule, PassportModule, JwtModule.register({})],
//   providers: [AuthService, LocalStrategy, JwtStrategy],
//   controllers: [AuthController],
// })
// export class AuthModule {}
