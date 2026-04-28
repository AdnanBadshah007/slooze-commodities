import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { Role } from '../src/domain/role';

const prisma = new PrismaClient();

async function main() {
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  const managerHash = await bcrypt.hash('Manager123!', 10);
  const keeperHash = await bcrypt.hash('Keeper123!', 10);

  await prisma.user.createMany({
    data: [
      {
        email: 'manager@slooze.xyz',
        password: managerHash,
        role: Role.MANAGER,
      },
      {
        email: 'keeper@slooze.xyz',
        password: keeperHash,
        role: Role.STORE_KEEPER,
      },
    ],
  });

  await prisma.product.createMany({
    data: [
      {
        name: 'Arabica Coffee Beans',
        sku: 'AG-ARB-01',
        category: 'Agricultural',
        unit: 'kg',
        quantity: 1200,
        priceCents: 450000,
        commodityType: 'Soft commodities',
      },
      {
        name: 'Brent Crude Oil',
        sku: 'EN-BRE-01',
        category: 'Energy',
        unit: 'barrel',
        quantity: 840,
        priceCents: 78250000,
        commodityType: 'Benchmark crude',
      },
      {
        name: 'Copper Cathode',
        sku: 'MT-CU-01',
        category: 'Industrial Metals',
        unit: 'metric ton',
        quantity: 185,
        priceCents: 89200000,
        commodityType: 'Base metal',
      },
      {
        name: 'North American Wheat',
        sku: 'AG-WH-01',
        category: 'Agricultural',
        unit: 'bushel',
        quantity: 9800,
        priceCents: 72000,
        commodityType: 'Grains',
      },
      {
        name: 'Gold Bar · 1kg',
        sku: 'PM-AU-01',
        category: 'Precious Metals',
        unit: 'kg',
        quantity: 45,
        priceCents: 6825000000n,
        commodityType: 'Bullion',
      },
    ],
  });

  console.log(
    'Seed finished. manager@slooze.xyz / Manager123!  ·  keeper@slooze.xyz / Keeper123!',
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
