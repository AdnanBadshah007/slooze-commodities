import { PartialType } from '@nestjs/graphql';
import { Field, Float, InputType, Int } from '@nestjs/graphql';
import { MaxLength, Min } from 'class-validator';

@InputType()
export class CreateProductInput {
  @Field()
  @MaxLength(200)
  name!: string;

  @Field()
  @MaxLength(80)
  sku!: string;

  @Field()
  @MaxLength(120)
  category!: string;

  @Field()
  @MaxLength(40)
  unit!: string;

  @Field(() => Int)
  @Min(0)
  quantity!: number;

  /** Whole US cents per unit */
  @Field(() => Float)
  @Min(0)
  priceCents!: number;

  @Field(() => String, { nullable: true })
  commodityType?: string | null;
}

@InputType()
export class UpdateProductInput extends PartialType(CreateProductInput) {}
