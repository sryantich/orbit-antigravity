import { z } from 'zod';

// Instance schemas
export const createInstanceSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9-_ ]*$/, 'Name must start with alphanumeric'),
  region: z.string().default('us-central1'),
});

export type CreateInstanceInput = z.infer<typeof createInstanceSchema>;

// Agent schemas
export const createAgentSchema = z.object({
  instanceId: z.string().min(1, 'Instance is required'),
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  prompt: z
    .string()
    .min(10, 'Prompt must be at least 10 characters')
    .max(10000, 'Prompt must be less than 10000 characters'),
  context: z
    .object({
      files: z.array(z.string()).optional(),
      mcpConnections: z
        .array(
          z.object({
            type: z.string(),
            resourceId: z.string(),
            label: z.string().optional(),
          })
        )
        .optional(),
    })
    .optional(),
  autoApprove: z.boolean().default(false),
});

export type CreateAgentInput = z.infer<typeof createAgentSchema>;

// Reject schema
export const rejectArtifactSchema = z.object({
  feedback: z
    .string()
    .min(10, 'Please provide at least 10 characters of feedback')
    .max(1000, 'Feedback must be less than 1000 characters')
    .optional(),
});

export type RejectArtifactInput = z.infer<typeof rejectArtifactSchema>;

// Settings schema
export const settingsSchema = z.object({
  notifications: z.object({
    email: z.boolean(),
    push: z.boolean(),
    artifactReady: z.boolean(),
    agentComplete: z.boolean(),
  }),
  defaultRegion: z.string(),
  autoApprove: z.boolean(),
  theme: z.enum(['light', 'dark', 'system']),
});

export type SettingsInput = z.infer<typeof settingsSchema>;

// Helper to get validation errors
export function getValidationErrors<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): Record<string, string> | null {
  const result = schema.safeParse(data);

  if (result.success) {
    return null;
  }

  const errors: Record<string, string> = {};

  for (const issue of result.error.issues) {
    const path = issue.path.join('.');
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  }

  return errors;
}
