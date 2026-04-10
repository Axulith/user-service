import { z } from 'zod';

const getUserByAuthIdSchema = z.object({
  authUserId: z.string().trim().min(1).optional(),
});

export class GetUserByAuthIdDto {
  constructor(readonly authUserId?: string) {}

  static from(payload: unknown): GetUserByAuthIdDto {
    const parsed = getUserByAuthIdSchema.parse(payload);
    return new GetUserByAuthIdDto(parsed.authUserId);
  }
}
