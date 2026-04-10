import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';

export type UpdateProfileCommand = {
  authUserId?: string;
  email?: string;
  displayName?: string;
  roles?: string[];
  updateRoles?: boolean;
};

export type ValidatedUpdateProfileInput = {
  authUserId: string;
  email?: string;
  displayName?: string;
  roles: string[];
  updateRoles: boolean;
};

export function validateUpdateProfileCommand(
  input: UpdateProfileCommand,
): ValidatedUpdateProfileInput {
  const authUserId = input.authUserId?.trim();
  if (!authUserId) {
    throw new RpcException({
      code: status.INVALID_ARGUMENT,
      message: 'auth_user_id is required',
    });
  }

  const rawEmail = input.email?.trim();
  const email =
    rawEmail !== undefined && rawEmail !== ''
      ? rawEmail.toLowerCase()
      : undefined;
  if (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new RpcException({
      code: status.INVALID_ARGUMENT,
      message: 'email is invalid',
    });
  }

  const rawDisplay = input.displayName?.trim();
  const displayName =
    rawDisplay !== undefined && rawDisplay !== '' ? rawDisplay : undefined;

  const updateRoles = input.updateRoles === true;
  const roles = input.roles ?? [];

  if (email === undefined && displayName === undefined && !updateRoles) {
    throw new RpcException({
      code: status.INVALID_ARGUMENT,
      message:
        'at least one of email, display_name, or roles update is required',
    });
  }

  return {
    authUserId,
    email,
    displayName,
    roles,
    updateRoles,
  };
}
