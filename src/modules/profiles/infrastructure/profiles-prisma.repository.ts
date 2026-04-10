import { Injectable } from '@nestjs/common';
import type { User, UserRole } from '@prisma/client';
import { UserStatus } from '@prisma/client';
import { PrismaService } from '../../../database';
import {
  ProfilesRepository,
  type UpdateProfileInput,
  type UpsertProfileInput,
} from '../application';

@Injectable()
export class ProfilesPrismaRepository implements ProfilesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findUserByAuthUserId(authUserId: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { authUserId },
    });
  }

  upsertUserByAuthUserId(input: UpsertProfileInput): Promise<User> {
    return this.prisma.user.upsert({
      where: { authUserId: input.authUserId },
      update: {
        displayName: input.displayName,
        email: input.email,
        roles: input.roles,
        status: UserStatus.ACTIVE,
        deletedAt: null,
      },
      create: {
        authUserId: input.authUserId,
        displayName: input.displayName,
        email: input.email,
        roles: input.roles,
      },
    });
  }

  async createUserByAuthUserId(
    input: UpsertProfileInput,
  ): Promise<
    { created: true; user: User } | { created: false; reason: 'already_exists' }
  > {
    const existing = await this.prisma.user.findUnique({
      where: { authUserId: input.authUserId },
    });
    if (existing) {
      return { created: false, reason: 'already_exists' };
    }

    const user = await this.prisma.user.create({
      data: {
        authUserId: input.authUserId,
        displayName: input.displayName,
        email: input.email,
        roles: input.roles,
      },
    });
    return { created: true, user };
  }

  async updateUserByAuthUserId(
    input: UpdateProfileInput,
  ): Promise<User | null> {
    const data: {
      email?: string;
      displayName?: string;
      roles?: UserRole[];
    } = {};

    if (input.email !== undefined) {
      data.email = input.email;
    }
    if (input.displayName !== undefined) {
      data.displayName = input.displayName;
    }
    if (input.updateRoles && input.roles !== undefined) {
      data.roles = input.roles;
    }

    try {
      return await this.prisma.user.update({
        where: { authUserId: input.authUserId },
        data,
      });
    } catch {
      return null;
    }
  }

  async softDeleteUserByAuthUserId(authUserId: string): Promise<User | null> {
    try {
      return await this.prisma.user.update({
        where: { authUserId },
        data: {
          status: UserStatus.DELETED,
          deletedAt: new Date(),
        },
      });
    } catch {
      return null;
    }
  }
}
