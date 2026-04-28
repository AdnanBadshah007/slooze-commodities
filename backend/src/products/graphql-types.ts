import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { Role } from '../domain/role';

@ObjectType()
export class UserGql {
  @Field(() => String)
  id!: string;

  @Field()
  email!: string;

  @Field(() => Role)
  role!: Role;
}

@ObjectType()
export class AuthPayloadGql {
  @Field()
  access_token!: string;

  @Field(() => UserGql)
  user!: UserGql;
}

/** Prisma stores priceCents as BigInt; GraphQL exposes it as Float (whole cents). */
@ObjectType()
export class ProductGql {
  @Field(() => String)
  id!: string;

  @Field()
  name!: string;

  @Field()
  sku!: string;

  @Field()
  category!: string;

  @Field()
  unit!: string;

  @Field(() => Int)
  quantity!: number;

  @Field(() => Float)
  priceCents!: number;

  @Field(() => String, { nullable: true })
  commodityType!: string | null;

  @Field(() => Date)
  createdAt!: Date;

  @Field(() => Date)
  updatedAt!: Date;
}

@ObjectType()
export class CategoryStatGql {
  @Field()
  category!: string;

  @Field(() => Int)
  productCount!: number;

  @Field(() => Int)
  totalQuantity!: number;
}

@ObjectType()
export class DashboardGql {
  @Field(() => Int)
  totalProducts!: number;

  @Field(() => Int)
  totalQuantity!: number;

  @Field(() => Float)
  totalValueCents!: number;

  @Field(() => [CategoryStatGql])
  byCategory!: CategoryStatGql[];

  @Field(() => [ProductGql])
  lowStockAlerts!: ProductGql[];
}
