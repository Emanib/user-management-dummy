
import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PrismaService } from '../prisma/prisma.service'

@Controller('auth')
export class AuthController {
  constructor(private prisma: PrismaService) {}

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
    async getProfile(@Req() req) {
    // Extract keycloakId and email from req.user
    const keycloakId = req.user.sub; // Adjust this if your JWT uses a different field
    const email = req.user.email;
    const name = req.user.name;

    const user = await this.prisma.user.upsert({
      where: { email: email }, // Use a unique field from your Prisma schema
      update: { email: email }, // Update email in case it changed
      create: {
       sub: keycloakId,
        email: email,
        name,
      },
    });

    console.log('User from database:', user);

    return {
      message: 'Protected route works 🎉',
      user: req.user, // The Keycloak token data
      dbUser: user,   // The user data from your database
    };
  // console.log('req.user:', req.user) // ✅ check backend logs
  //    return {
  //     message: 'Protected route works 🎉',
  //     user: req.user,
  //   }; // comes from Keycloak JWT
  }
}

// import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
// import { AuthService } from './auth.service';
// import { RegisterDto } from './dtos/register.dto/register.dto';
// import { LoginDto } from './dtos/login.dto/login.dto';
// // import { LocalAuthGuard } from './guards/local-auth.guard';
// // import { JwtAuthGuard } from './guards/jwt-auth/jwt-auth.guard';
// @Controller('auth')
// export class AuthController {
//   constructor(private readonly auth: AuthService) {}

//   @Post('register')
//   register(@Body() dto: RegisterDto) {
//     return this.auth.register(dto);
//   }

//   // Passport Local guard puts validated user on req.user
//   @Post('login')
//   async login(@Req() req: any) {
//     return this.auth.login(req.user);
//   }

//   // @Post('refresh')
//   // async refresh(@Body() body: {  refreshToken: string }) {
//   //   return this.auth.refresh( body.refreshToken);
//   // }

//   @Post('logout')
//   async logout(@Req() req: any, @Body() body: { refreshToken: string }) {
//     return this.auth.logout(req.user.sub, body.refreshToken);
//   }

//   // Quick protected ping for testing guards
//   @Get('protected-ping')
//   ping(@Req() req: any) {
//     return { ok: true, user: req.user };
//   }
// }

