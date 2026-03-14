const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const features = await prisma.feature.findMany();
    console.log('Successfully connected to DB. Feature count:', features.length);
  } catch (e) {
    console.error('Failed to connect to DB:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
