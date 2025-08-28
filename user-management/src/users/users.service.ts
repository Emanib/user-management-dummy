import { Injectable  ,NotFoundException , BadRequestException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dtos/create-user.dto/create-user.dto'
import KeycloakAdminClient from '@keycloak/keycloak-admin-client';

interface JwtUser { sub: string; email?: string; name?: string; roles?: string[] }

// Define RoleMappingPayload interface for Keycloak role mapping
interface RoleMappingPayload {
  id: string;
  name: string;
}


@Injectable()
export class UsersService {
constructor(private prisma: PrismaService) {}


async upsertFromJwt(jwtUser: JwtUser) {
const { sub, email, name } = jwtUser;
return this.prisma.user.upsert({
where: { sub },
update: { email: email ?? undefined, name: name ?? undefined },
create: { sub, email: email ?? null, name: name ?? null },
});
}


async findBySub(sub: string) {
return this.prisma.user.findUnique({ where: { sub } });
}


async findAll({ page, limit }: { page: number; limit: number }) {
  const skip = (page - 1) * limit;

  const [users, total] = await this.prisma.$transaction([
    this.prisma.user.findMany({
      skip,
      take: limit,
      select: { id: true, email: true, name: true, roles: true, createdAt: true },
    }),
    this.prisma.user.count(),
  ]);

  return {
    data: users,
    total,
    page,
    lastPage: Math.ceil(total / limit),
  };
}

async create(dto: CreateUserDto) {
    // 1. Check if email already exists
        const kcAdminClient = new KeycloakAdminClient({
      baseUrl: process.env.KC_AUTH_SERVER_URL,
      realmName: process.env.KC_REALM,
    });
  // const existingKeycloakUsers = await kcAdminClient.users.find({
  //       email: dto.email,
  //     });

  //     if (existingKeycloakUsers && existingKeycloakUsers.length > 0) {
  //       throw new BadRequestException('User with this email already exists in Keycloak');
  //     }
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }



   const auth=  await kcAdminClient.auth({
       grantType: 'password', // 🔑 Use the correct grant type
    clientId: process.env.KC_CLIENT_ID as string, // Your client ID (e.g., eman_98)
    clientSecret: process.env.KC_CLIENT_SECRET,
    });
    console.log(auth,"dd")

    try {
      // 2. Create the user in Keycloak
      const kcUser = await kcAdminClient.users.create({
        email: dto.email,
        username: dto.email,
        firstName: dto.name,
        enabled: true,
      });

      // 3. Find the Keycloak client by its clientId
      const clients = await kcAdminClient.clients.find({ clientId: 'eman_98' });
      if (clients.length === 0) {
        throw new BadRequestException('Keycloak client "eman_98" not found');
      }
      const client = clients[0];

      if (!client.id) {
        throw new BadRequestException('Keycloak client id is undefined');
      }

      // 4. Find the role within that client
      if (!dto.roleName || typeof dto.roleName !== 'string') {
        throw new BadRequestException('Role name must be a valid string');
      }
      const kcRole = await kcAdminClient.clients.findRole({ id: client.id, roleName: dto.roleName });
      if (!kcRole) {
        throw new BadRequestException(`Keycloak role "${dto.roleName}" not found for client "${client.clientId}"`);
      }

      // 5. Create a payload that strictly conforms to RoleMappingPayload
      const rolePayload: RoleMappingPayload = {
        id: kcRole.id as string,
        name: kcRole.name as string
      };

      // 6. Assign the client role to the user
      await kcAdminClient.users.addClientRoleMappings({
        id: kcUser.id as string,
        clientUniqueId: client.id as string,
        roles: [rolePayload], // Pass the validated payload
      });

      // 7. Create the user in your Prisma database
      const dbRole = await this.prisma.role.findUnique({
        where: { name: dto.roleName },
      });
      if (!dbRole) {
        throw new BadRequestException(`Database role "${dto.roleName}" not found`);
      }

      return this.prisma.user.create({
        data: {
          sub: kcUser.id as string,
          email: dto.email,
          name: dto.name,
          roles: {
            connect: { id: dbRole.id },
          },
        },
        select: {
          id: true,
          email: true,
          name: true,
          roles: { select: { name: true } },
          createdAt: true,
        },
      });
    } catch (error) {
      console.error('Failed to create user:', error);
      throw new BadRequestException('Failed to create user');
    }
  }
}
// import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
// import { PrismaService } from '../prisma/prisma.service';
// import { CreateUserDto } from './dtos/create-user.dto/create-user.dto';
// import * as bcrypt from 'bcrypt';
// import { UpdateUserDto } from './dtos/update-user.dto/update-user.dto';

// @Injectable()
// export class UsersService {
//   constructor(private prisma: PrismaService) {}

//   async create(dto: CreateUserDto) {
//      // 1. Check if email already exists
//   const existingUser = await this.prisma.user.findUnique({
//     where: { email: dto.email },
//   });

//    if (existingUser) {
//     throw new BadRequestException('Email already exists');
//   }
//     const hash = await bcrypt.hash(dto.password, 10);
//     return this.prisma.user.create({
//       data: { email: dto.email, password: hash, name: dto.name, role: dto.role },
//       select: { id: true, email: true, name: true, role: true, createdAt: true },
//     });
//   }
// // list of users paginated
// async findAll({ page, limit }: { page: number; limit: number }) {
//   const skip = (page - 1) * limit;

//   const [users, total] = await this.prisma.$transaction([
//     this.prisma.user.findMany({
//       skip,
//       take: limit,
//       select: { id: true, email: true, name: true, role: true, createdAt: true },
//     }),
//     this.prisma.user.count(),
//   ]);

//   return {
//     data: users,
//     total,
//     page,
//     lastPage: Math.ceil(total / limit),
//   };
// }


//   findByEmail(email: string) {
//     return this.prisma.user.findUnique({ where: { email } });
//   }

//   findById(id: string) {
//     return this.prisma.user.findUnique({ where: { id } });
//   }

//   async delete(id: string) {
//   // 1. Check if user exists
//   const user = await this.prisma.user.findUnique({ where: { id } });
//   if (!user) {
//     throw new NotFoundException('User not found');
//   }

//   // 2. Delete user
//   await this.prisma.user.delete({ where: { id } });

//   return { message: 'User deleted successfully', id };
// }

//   updateRole(id: string, dto: UpdateUserDto) {
//     return this.prisma.user.update({
//       where: { id },
//       data: { role: dto.role },
//       select: { id: true, email: true, name: true, role: true },
//     });
//   }
// //  Reset role of user
//   async removeRole(userId: string) {
//   const user = await this.prisma.user.findUnique({ where: { id: userId } });
//   if (!user) throw new NotFoundException('User not found');

//   // Reset role to USER (default)
//   const updatedUser = await this.prisma.user.update({
//     where: { id: userId },
//     data: { role: 'USER' }, // reset to default role
//     select: { id: true, email: true, name: true, role: true },
//   });

//   return { message: 'Role removed successfully', user: updatedUser };
// }
// }

