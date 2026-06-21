import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import 'dotenv/config';

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');
  
  // Create the default Syndicate
  const ring = await prisma.ring.upsert({
    where: { id: 'default-syndicate' },
    update: {},
    create: {
      id: 'default-syndicate',
      name: 'Sector 7-G Democratic Pod',
      status: 'ACTIVE',
      weeklyQuota: 1000,
      treasury: {
        create: {
          balance: 124500.00
        }
      }
    }
  });

  console.log('Default syndicate created:', ring.name);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
