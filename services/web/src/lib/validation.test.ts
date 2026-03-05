import { describe, it, expect } from 'vitest';
import {
  createInstanceSchema,
  createAgentSchema,
  rejectArtifactSchema,
  settingsSchema,
  getValidationErrors,
} from './validation';

describe('createInstanceSchema', () => {
  it('validates correct instance data', () => {
    const result = createInstanceSchema.safeParse({
      name: 'dev-environment',
      region: 'us-central1',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty name', () => {
    const result = createInstanceSchema.safeParse({
      name: '',
      region: 'us-central1',
    });
    expect(result.success).toBe(false);
  });

  it('rejects name exceeding 100 characters', () => {
    const result = createInstanceSchema.safeParse({
      name: 'a'.repeat(101),
      region: 'us-central1',
    });
    expect(result.success).toBe(false);
  });

  it('rejects name starting with special character', () => {
    const result = createInstanceSchema.safeParse({
      name: '-invalid-name',
      region: 'us-central1',
    });
    expect(result.success).toBe(false);
  });

  it('allows name with hyphens and underscores', () => {
    const result = createInstanceSchema.safeParse({
      name: 'dev-env_test 123',
      region: 'us-central1',
    });
    expect(result.success).toBe(true);
  });

  it('defaults region to us-central1', () => {
    const result = createInstanceSchema.parse({
      name: 'test-instance',
    });
    expect(result.region).toBe('us-central1');
  });
});

describe('createAgentSchema', () => {
  it('validates correct agent data', () => {
    const result = createAgentSchema.safeParse({
      instanceId: 'inst-123',
      name: 'Build Agent',
      prompt: 'Create a login page with email and password fields',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty instanceId', () => {
    const result = createAgentSchema.safeParse({
      instanceId: '',
      name: 'Agent',
      prompt: 'Do something important',
    });
    expect(result.success).toBe(false);
  });

  it('rejects prompt less than 10 characters', () => {
    const result = createAgentSchema.safeParse({
      instanceId: 'inst-123',
      name: 'Agent',
      prompt: 'Short',
    });
    expect(result.success).toBe(false);
  });

  it('rejects prompt exceeding 10000 characters', () => {
    const result = createAgentSchema.safeParse({
      instanceId: 'inst-123',
      name: 'Agent',
      prompt: 'a'.repeat(10001),
    });
    expect(result.success).toBe(false);
  });

  it('validates with optional context', () => {
    const result = createAgentSchema.safeParse({
      instanceId: 'inst-123',
      name: 'Build Agent',
      prompt: 'Create a login page',
      context: {
        files: ['src/index.ts', 'package.json'],
        mcpConnections: [{ type: 'github', resourceId: 'repo-123', label: 'My Repo' }],
      },
    });
    expect(result.success).toBe(true);
  });

  it('defaults autoApprove to false', () => {
    const result = createAgentSchema.parse({
      instanceId: 'inst-123',
      name: 'Build Agent',
      prompt: 'Create a login page',
    });
    expect(result.autoApprove).toBe(false);
  });
});

describe('rejectArtifactSchema', () => {
  it('validates empty feedback (optional)', () => {
    const result = rejectArtifactSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('validates feedback with minimum length', () => {
    const result = rejectArtifactSchema.safeParse({
      feedback: 'This needs more work',
    });
    expect(result.success).toBe(true);
  });

  it('rejects feedback less than 10 characters', () => {
    const result = rejectArtifactSchema.safeParse({
      feedback: 'Bad',
    });
    expect(result.success).toBe(false);
  });

  it('rejects feedback exceeding 1000 characters', () => {
    const result = rejectArtifactSchema.safeParse({
      feedback: 'a'.repeat(1001),
    });
    expect(result.success).toBe(false);
  });
});

describe('settingsSchema', () => {
  it('validates correct settings', () => {
    const result = settingsSchema.safeParse({
      notifications: {
        email: true,
        push: false,
        artifactReady: true,
        agentComplete: true,
      },
      defaultRegion: 'us-central1',
      autoApprove: false,
      theme: 'dark',
    });
    expect(result.success).toBe(true);
  });

  it('validates all theme options', () => {
    const themes = ['light', 'dark', 'system'] as const;

    themes.forEach((theme) => {
      const result = settingsSchema.safeParse({
        notifications: {
          email: true,
          push: true,
          artifactReady: true,
          agentComplete: true,
        },
        defaultRegion: 'us-central1',
        autoApprove: false,
        theme,
      });
      expect(result.success).toBe(true);
    });
  });

  it('rejects invalid theme', () => {
    const result = settingsSchema.safeParse({
      notifications: {
        email: true,
        push: true,
        artifactReady: true,
        agentComplete: true,
      },
      defaultRegion: 'us-central1',
      autoApprove: false,
      theme: 'invalid',
    });
    expect(result.success).toBe(false);
  });
});

describe('getValidationErrors', () => {
  it('returns null for valid data', () => {
    const errors = getValidationErrors(createInstanceSchema, {
      name: 'valid-name',
      region: 'us-central1',
    });
    expect(errors).toBeNull();
  });

  it('returns error messages for invalid data', () => {
    const errors = getValidationErrors(createInstanceSchema, {
      name: '',
      region: 'us-central1',
    });
    expect(errors).not.toBeNull();
    expect(errors?.name).toBeDefined();
  });

  it('returns first error for each field', () => {
    const errors = getValidationErrors(createAgentSchema, {
      instanceId: '',
      name: '',
      prompt: 'short',
    });
    expect(errors).not.toBeNull();
    expect(errors?.instanceId).toBe('Instance is required');
    expect(errors?.name).toBe('Name is required');
  });

  it('handles nested field errors', () => {
    const errors = getValidationErrors(settingsSchema, {
      notifications: {
        email: 'not-boolean', // should be boolean
      },
      defaultRegion: 'us-central1',
      autoApprove: false,
      theme: 'dark',
    });
    expect(errors).not.toBeNull();
  });
});
