import type { User, UserRole } from '@prisma/client';

export type UpsertProfileInput = {
  authUserId: string;
  displayName: string;
  email: string;
  roles: UserRole[];
};

export type UpdateProfileInput = {
  authUserId: string;
  email?: string;
  displayName?: string;
  roles?: UserRole[];
  updateRoles: boolean;
};

export abstract class ProfilesRepository {
  abstract findUserByAuthUserId(authUserId: string): Promise<User | null>;

  abstract upsertUserByAuthUserId(input: UpsertProfileInput): Promise<User>;

  abstract createUserByAuthUserId(
    input: UpsertProfileInput,
  ): Promise<
    { created: true; user: User } | { created: false; reason: 'already_exists' }
  >;

  abstract updateUserByAuthUserId(
    input: UpdateProfileInput,
  ): Promise<User | null>;

  abstract softDeleteUserByAuthUserId(authUserId: string): Promise<User | null>;
}
