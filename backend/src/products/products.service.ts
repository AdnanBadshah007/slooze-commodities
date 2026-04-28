import { Injectable, NotFoundException } from '@nestjs/common';
import { Product, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

function toBigIntCents(input: unknown): bigint {
  if (typeof input === 'bigint') {
    return input;
  }
  if (typeof input === 'number' && Number.isFinite(input)) {
    return BigInt(Math.round(input));
  }
  if (typeof input === 'string' && input.trim() !== '') {
    return BigInt(input.split('.')[0]);
  }
  return 0n;
}

export type CreateProductPayload = {
  name: string;
  sku: string;
  category: string;
  unit: string;
  quantity: number;
  /** May come from REST/JSON or GraphQL (number) */
  priceCents: number | bigint;
  commodityType?: string | null;
};

export type UpdateProductPayload = Partial<CreateProductPayload>;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Product[]> {
    return this.prisma.product.findMany({ orderBy: { updatedAt: 'desc' } });
  }

  async findOne(id: string): Promise<Product> {
    const p = await this.prisma.product.findUnique({ where: { id } });
    if (!p) {
      throw new NotFoundException('Product not found');
    }
    return p;
  }

  create(data: CreateProductPayload): Promise<Product> {
    return this.prisma.product.create({
      data: {
        name: data.name,
        sku: data.sku,
        category: data.category,
        unit: data.unit,
        quantity: data.quantity,
        priceCents: toBigIntCents(data.priceCents),
        commodityType: data.commodityType ?? null,
      },
    });
  }

  async update(id: string, data: UpdateProductPayload): Promise<Product> {
    await this.findOne(id);
    const patch: Prisma.ProductUpdateInput = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.sku !== undefined) patch.sku = data.sku;
    if (data.category !== undefined) patch.category = data.category;
    if (data.unit !== undefined) patch.unit = data.unit;
    if (data.quantity !== undefined) patch.quantity = data.quantity;
    if (data.priceCents !== undefined) {
      patch.priceCents = toBigIntCents(data.priceCents);
    }
    if (data.commodityType !== undefined) {
      patch.commodityType = data.commodityType;
    }
    return this.prisma.product.update({
      where: { id },
      data: patch,
    });
  }

  async dashboardStats() {
    const products = await this.prisma.product.findMany();
    const totalProducts = products.length;
    const totalQuantity = products.reduce((a, p) => a + p.quantity, 0);
    let totalValueCents = 0n;
    for (const p of products) {
      totalValueCents += BigInt(p.quantity) * BigInt(p.priceCents);
    }
    const byCategoryMap = new Map<
      string,
      { count: number; quantity: number }
    >();
    for (const p of products) {
      const cur = byCategoryMap.get(p.category) ?? { count: 0, quantity: 0 };
      cur.count += 1;
      cur.quantity += p.quantity;
      byCategoryMap.set(p.category, cur);
    }
    const byCategory = [...byCategoryMap.entries()].map(([category, v]) => ({
      category,
      productCount: v.count,
      totalQuantity: v.quantity,
    }));
    const lowStockAlerts = await this.prisma.product.findMany({
      where: { quantity: { lt: 250 } },
      orderBy: { quantity: 'asc' },
      take: 12,
    });
    const totalSafe =
      totalValueCents <= BigInt(Number.MAX_SAFE_INTEGER)
        ? Number(totalValueCents)
        : Number.MAX_SAFE_INTEGER;
    return {
      totalProducts,
      totalQuantity,
      totalValueCents: totalSafe,
      byCategory,
      lowStockAlerts,
    };
  }
}
