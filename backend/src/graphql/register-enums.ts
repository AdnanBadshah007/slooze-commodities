/** Registers Prisma enums for GraphQL codegen. Side-effect import in AppModule only. */
import { registerEnumType } from '@nestjs/graphql';
import { Role } from '../domain/role';

registerEnumType(Role, {
  name: 'Role',
  description: 'Access role for commodities platform',
});
