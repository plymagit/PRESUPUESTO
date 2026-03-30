import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
prisma.entry.deleteMany({where: {type: 'REAL'}}).then((res) => {
  console.log('Deleted REAL entries:', res.count);
  process.exit(0);
});
