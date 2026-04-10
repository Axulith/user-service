import { z } from 'zod';

const upsertUserByAuthIdSchema = z.object({
  authUserId: z.string().trim().min(1),
  displayName: z.string().trim().min(1),
  email: z.string().trim().email(),
  roles: z.array(z.string().trim().min(1)).optional(),
});

export class UpsertUserByAuthIdDto {
  constructor(
    readonly authUserId: string,
    readonly displayName: string,
    readonly email: string,
    readonly roles: string[] = [],
  ) {}

  static from(payload: unknown): UpsertUserByAuthIdDto {
    const parsed = upsertUserByAuthIdSchema.parse(payload);
    return new UpsertUserByAuthIdDto(
      parsed.authUserId,
      parsed.displayName,
      parsed.email,
      parsed.roles ?? [],
    );
  }
}
