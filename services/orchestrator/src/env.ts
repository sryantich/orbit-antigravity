import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  ORCHESTRATOR_PORT: z.string().default('5000'),

  // Redis
  REDIS_URL: z.string().default('redis://localhost:6379'),

  // Docker
  DOCKER_HOST: z.string().optional(),
  DOCKER_CERT_PATH: z.string().optional(),
  DOCKER_TLS_VERIFY: z.string().optional(),

  // Antigravity Image
  AG_IMAGE: z.string().default('orbit-antigravity-base:latest'),

  // API callback URL
  API_URL: z.string().default('http://localhost:4000'),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('Invalid environment variables:');
    console.error(result.error.format());
    process.exit(1);
  }

  return result.data;
}

export const env = validateEnv();
