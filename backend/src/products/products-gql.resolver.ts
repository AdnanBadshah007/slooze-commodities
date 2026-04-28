import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Role } from '../domain/role';
import { AuthService } from '../auth/auth.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateProductInput } from './dto/create-product.input';
import { UpdateProductInput } from './dto/update-product.input';
import {
  AuthPayloadGql,
  DashboardGql,
  ProductGql,
} from './graphql-types';
import { toProductGql } from './product-gql.mapper';
import { ProductsService } from './products.service';

@Resolver()
export class ProductsGqlResolver {
  constructor(
    private readonly productsService: ProductsService,
    private readonly auth: AuthService,
  ) {}

  @Mutation(() => AuthPayloadGql)
  async login(
    @Args('email') email: string,
    @Args('password') password: string,
  ): Promise<AuthPayloadGql> {
    return this.auth.login(email, password) as Promise<AuthPayloadGql>;
  }

  @Query(() => [ProductGql])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER, Role.STORE_KEEPER)
  async products(): Promise<ProductGql[]> {
    const rows = await this.productsService.findAll();
    return rows.map(toProductGql);
  }

  @Query(() => ProductGql)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER, Role.STORE_KEEPER)
  async product(@Args('id') id: string): Promise<ProductGql> {
    const row = await this.productsService.findOne(id);
    return toProductGql(row);
  }

  @Mutation(() => ProductGql)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER, Role.STORE_KEEPER)
  async createProduct(
    @Args('input') input: CreateProductInput,
  ): Promise<ProductGql> {
    const row = await this.productsService.create(input);
    return toProductGql(row);
  }

  @Mutation(() => ProductGql)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER, Role.STORE_KEEPER)
  async updateProduct(
    @Args('id') id: string,
    @Args('input') input: UpdateProductInput,
  ): Promise<ProductGql> {
    const row = await this.productsService.update(id, input);
    return toProductGql(row);
  }

  @Query(() => DashboardGql)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MANAGER)
  async dashboard(): Promise<DashboardGql> {
    const stats = await this.productsService.dashboardStats();
    return {
      ...stats,
      lowStockAlerts: stats.lowStockAlerts.map(toProductGql),
    };
  }
}
