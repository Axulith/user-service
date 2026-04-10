import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';

export type UpsertProfileCommand = {
  authUserId?: string;
  displayName?: string;
  email?: string;
  roles?: string[];
};

export type ValidatedUpsertProfileInput = {
  authUserId: string;
  displayName: string;
  email: string;
  roles: string[];
};

export function validateUpsertProfileCommand(
  input: UpsertProfileCommand,
): ValidatedUpsertProfileInput {
  const authUserId = input.authUserId?.trim();
  if (!authUserId) {
    throw new RpcException({
      code: status.INVALID_ARGUMENT,
      message: 'auth_user_id is required',
    });
  }

  const email = input.email?.trim().toLowerCase();
  const displayName = input.displayName?.trim();

  if (!email || !displayName) {
    throw new RpcException({
      code: status.INVALID_ARGUMENT,
      message: 'email and display_name are required',
    });
  }

  return {
    authUserId,
    displayName,
    email,
    roles: input.roles ?? [],
  };
}
