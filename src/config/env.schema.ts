import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3002),
  SERVICE_NAME: z.string().min(1).default('user-service'),
  USER_GRPC_URL: z.string().min(1).default('0.0.0.0:50052'),
  NATS_URL: z.string().min(1).default('nats://localhost:4222'),
  NATS_PLATFORM_EVENTS_SUBJECT: z
    .string()
    .min(1)
    .default('axulith.platform.events'),
  DATABASE_URL: z
    .string()
    .url()
    .default(
      'postgresql://postgres:postgres@postgres:5432/user_service?schema=public',
    ),
  GATEWAY_INTERNAL_URL: z.string().min(1).default('gateway:3000'),
});

export type Env = z.infer<typeof envSchema>;
