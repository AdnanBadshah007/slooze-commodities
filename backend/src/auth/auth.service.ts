import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Role, parseRole } from '../domain/role';
import { PrismaService } from '../prisma/prisma.service';

export type SafeUser = {
  id: string;
  email: string;
  role: Role;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<SafeUser | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return null;
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return null;
    }
    const role = parseRole(user.role);
    return {
      id: user.id,
      email: user.email,
      role: role ?? Role.STORE_KEEPER,
    };
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const access_token = await this.accessTokenFor(user);
    return { access_token, user };
  }

  async accessTokenFor(user: SafeUser): Promise<string> {
    return this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  }

  async userById(id: string): Promise<SafeUser | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    if (!row) return null;
    const role = parseRole(row.role);
    return {
      id: row.id,
      email: row.email,
      role: role ?? Role.STORE_KEEPER,
    };
  }
}
