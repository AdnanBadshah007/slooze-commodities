import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Role } from '../domain/role';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ProductsService } from './products.service';
import { CreateProductRestDto } from './dto/rest/create-product-rest.dto';
import { UpdateProductRestDto } from './dto/rest/update-product-rest.dto';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  @Roles(Role.MANAGER, Role.STORE_KEEPER)
  list() {
    return this.products.findAll();
  }

  @Post()
  @Roles(Role.MANAGER, Role.STORE_KEEPER)
  @UsePipes(new ValidationPipe({ whitelist: true }))
  create(@Body() body: CreateProductRestDto) {
    return this.products.create(body);
  }

  @Put(':id')
  @Roles(Role.MANAGER, Role.STORE_KEEPER)
  @UsePipes(new ValidationPipe({ whitelist: true }))
  update(
    @Param('id') id: string,
    @Body() body: UpdateProductRestDto,
  ) {
    return this.products.update(id, body);
  }
}
