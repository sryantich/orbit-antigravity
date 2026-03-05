import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_PORT: z.string().default('4000'),
  API_HOST: z.string().default('0.0.0.0'),

  // Database
  DATABASE_URL: z.string().url(),

  // Redis
  REDIS_URL: z.string().default('redis://localhost:6379'),

  // JWT
  JWT_SECRET: z.string().min(32),

  // Keycloak
  KEYCLOAK_URL: z.string().url().optional(),
  KEYCLOAK_REALM: z.string().default('orbit'),
  KEYCLOAK_CLIENT_ID: z.string().default('orbit-api'),
  KEYCLOAK_CLIENT_SECRET: z.string().optional(),

  // Orchestrator
  ORCHESTRATOR_URL: z.string().default('http://localhost:5000'),

  // CORS
  CORS_ORIGIN: z.string().optional(),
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
