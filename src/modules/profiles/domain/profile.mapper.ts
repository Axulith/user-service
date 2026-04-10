import type { User } from '@prisma/client';
import type { User as GrpcUser } from '../../../grpc/generated/users/v1/users';

export function toGrpcUser(user: User): GrpcUser {
  return {
    id: user.id,
    authUserId: user.authUserId,
    email: user.email,
    displayName: user.displayName,
    roles: user.roles.map((role) => role.toString()),
    status: user.status.toString(),
  };
}
