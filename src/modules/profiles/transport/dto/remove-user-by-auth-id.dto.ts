import { z } from 'zod';

const removeUserByAuthIdSchema = z.object({
  authUserId: z.string().trim().min(1),
});

export class RemoveUserByAuthIdDto {
  constructor(readonly authUserId: string) {}

  static from(payload: unknown): RemoveUserByAuthIdDto {
    const parsed = removeUserByAuthIdSchema.parse(payload);
    return new RemoveUserByAuthIdDto(parsed.authUserId);
  }
}
