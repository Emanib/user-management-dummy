// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { Role } from '../src/common/enums/enum.role'; // Assuming your enum is here

const prisma = new PrismaClient();

async function main() {
  const rolesToCreate = [
    Role.admin,
    Role.supervisor,
    Role.technician,
    Role.user,
  ];

  for (const roleName of rolesToCreate) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });