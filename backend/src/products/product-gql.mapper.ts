import type { Product } from '@prisma/client';
import { ProductGql } from './graphql-types';

/** GraphQL exposes cents as Float; Prisma stores BigInt. */
export function toProductGql(p: Product): ProductGql {
  return {
    id: p.id,
    name: p.name,
    sku: p.sku,
    category: p.category,
    unit: p.unit,
    quantity: p.quantity,
    priceCents: Number(p.priceCents),
    commodityType: p.commodityType,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}
