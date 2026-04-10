import type { UserRole } from '@prisma/client';

const USER_ROLES: UserRole[] = ['MEMBER', 'ADMIN', 'MANAGER', 'SUPPORT'].map(
  (role) => role as UserRole,
);

export function normalizeRoles(roles?: string[]): UserRole[] {
  const normalized = roles
    ?.map((role) => role.trim().toUpperCase())
    .filter((role): role is UserRole => USER_ROLES.includes(role as UserRole));

  if (!normalized?.length) {
    return ['MEMBER' as UserRole];
  }

  return [...new Set(normalized)];
}
