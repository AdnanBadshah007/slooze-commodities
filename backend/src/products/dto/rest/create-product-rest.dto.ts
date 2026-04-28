import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProductRestDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  sku!: string;

  @IsString()
  @MaxLength(120)
  category!: string;

  @IsString()
  @MaxLength(40)
  unit!: string;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  quantity!: number;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  priceCents!: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  commodityType?: string;
}
