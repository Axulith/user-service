import type { UpdateUserByAuthIdRequest } from '../../../../grpc/generated/users/v1/users';
import { validateUpdateProfileCommand } from '../../domain';

export class UpdateUserByAuthIdDto {
  constructor(
    readonly authUserId: string,
    readonly email: string | undefined,
    readonly displayName: string | undefined,
    readonly roles: string[],
    readonly updateRoles: boolean,
  ) {}

  static from(payload: UpdateUserByAuthIdRequest): UpdateUserByAuthIdDto {
    const validated = validateUpdateProfileCommand({
      authUserId: payload.authUserId,
      email: payload.email,
      displayName: payload.displayName,
      roles: payload.roles ?? [],
      updateRoles: payload.updateRoles,
    });
    return new UpdateUserByAuthIdDto(
      validated.authUserId,
      validated.email,
      validated.displayName,
      validated.roles,
      validated.updateRoles,
    );
  }
}
