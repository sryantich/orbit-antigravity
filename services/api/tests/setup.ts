import { beforeAll, afterAll } from 'vitest';

// Mock environment variables for testing
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/orbit_test';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.API_PORT = '4001';
process.env.NODE_ENV = 'test';

beforeAll(() => {
  // Global test setup
});

afterAll(() => {
  // Global test teardown
});
