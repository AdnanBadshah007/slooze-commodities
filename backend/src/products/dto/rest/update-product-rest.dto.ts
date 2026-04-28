import { PartialType } from '@nestjs/mapped-types';
import { CreateProductRestDto } from './create-product-rest.dto';

export class UpdateProductRestDto extends PartialType(CreateProductRestDto) {}
