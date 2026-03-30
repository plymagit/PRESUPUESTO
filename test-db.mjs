import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
prisma.entry.count().then(c => {
  console.log('Total entries in DB:', c);
  return prisma.entry.findFirst();
}).then(e => {
  console.log('First entry:', e);
  process.exit(0);
});
