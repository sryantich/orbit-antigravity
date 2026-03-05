/**
 * Shared constants and configuration values
 */

// ============================================
// Time Constants
// ============================================

export const Time = {
  /** Milliseconds in a second */
  SECOND: 1000,
  /** Milliseconds in a minute */
  MINUTE: 60 * 1000,
  /** Milliseconds in an hour */
  HOUR: 60 * 60 * 1000,
  /** Milliseconds in a day */
  DAY: 24 * 60 * 60 * 1000,
  /** Milliseconds in a week */
  WEEK: 7 * 24 * 60 * 60 * 1000,
} as const;

// ============================================
// Timeout Constants
// ============================================

export const Timeouts = {
  /** Default API request timeout */
  API_REQUEST: 30 * Time.SECOND,
  /** Default WebSocket ping interval */
  WS_PING_INTERVAL: 30 * Time.SECOND,
  /** WebSocket pong timeout */
  WS_PONG_TIMEOUT: 10 * Time.SECOND,
  /** Container provisioning timeout */
  CONTAINER_PROVISION: 5 * Time.MINUTE,
  /** Container health check timeout */
  CONTAINER_HEALTH: 30 * Time.SECOND,
  /** Agent execution timeout */
  AGENT_EXECUTION: 30 * Time.MINUTE,
  /** Artifact approval timeout */
  ARTIFACT_APPROVAL: 24 * Time.HOUR,
  /** Session idle timeout */
  SESSION_IDLE: 30 * Time.MINUTE,
  /** SSE keepalive interval */
  SSE_KEEPALIVE: 15 * Time.SECOND,
} as const;

// ============================================
// Limits
// ============================================

export const Limits = {
  /** Maximum instances per user */
  MAX_INSTANCES_PER_USER: 5,
  /** Maximum agents per instance */
  MAX_AGENTS_PER_INSTANCE: 10,
  /** Maximum concurrent agents per user */
  MAX_CONCURRENT_AGENTS: 3,
  /** Maximum artifacts to keep per agent */
  MAX_ARTIFACTS_PER_AGENT: 100,
  /** Maximum prompt length */
  MAX_PROMPT_LENGTH: 10000,
  /** Maximum instance name length */
  MAX_INSTANCE_NAME_LENGTH: 100,
  /** Maximum agent name length */
  MAX_AGENT_NAME_LENGTH: 100,
  /** Maximum feedback length */
  MAX_FEEDBACK_LENGTH: 1000,
  /** Maximum file size for uploads (10MB) */
  MAX_FILE_SIZE: 10 * 1024 * 1024,
  /** Maximum files per agent context */
  MAX_CONTEXT_FILES: 20,
  /** Maximum MCP connections per agent */
  MAX_MCP_CONNECTIONS: 5,
  /** Pagination default page size */
  DEFAULT_PAGE_SIZE: 20,
  /** Pagination maximum page size */
  MAX_PAGE_SIZE: 100,
} as const;

// ============================================
// Retry Configuration
// ============================================

export const RetryConfig = {
  /** Default max retry attempts */
  MAX_ATTEMPTS: 3,
  /** Initial retry delay */
  INITIAL_DELAY: 1000,
  /** Maximum retry delay */
  MAX_DELAY: 30 * Time.SECOND,
  /** Backoff multiplier */
  BACKOFF_FACTOR: 2,
} as const;

// ============================================
// HTTP Headers
// ============================================

export const Headers = {
  /** Authorization header */
  AUTHORIZATION: 'Authorization',
  /** Request ID header */
  REQUEST_ID: 'X-Request-ID',
  /** User agent header */
  USER_AGENT: 'User-Agent',
  /** Content type header */
  CONTENT_TYPE: 'Content-Type',
  /** Accept header */
  ACCEPT: 'Accept',
  /** Rate limit remaining */
  RATE_LIMIT_REMAINING: 'X-RateLimit-Remaining',
  /** Rate limit reset time */
  RATE_LIMIT_RESET: 'X-RateLimit-Reset',
} as const;

// ============================================
// Content Types
// ============================================

export const ContentTypes = {
  JSON: 'application/json',
  TEXT: 'text/plain',
  HTML: 'text/html',
  FORM: 'application/x-www-form-urlencoded',
  MULTIPART: 'multipart/form-data',
  SSE: 'text/event-stream',
  OCTET_STREAM: 'application/octet-stream',
} as const;

// ============================================
// Regions
// ============================================

export const Regions = {
  US_CENTRAL: 'us-central1',
  US_EAST: 'us-east1',
  US_WEST: 'us-west1',
  EUROPE_WEST: 'europe-west1',
  ASIA_EAST: 'asia-east1',
} as const;

export const DEFAULT_REGION = Regions.US_CENTRAL;

export const RegionNames: Record<string, string> = {
  [Regions.US_CENTRAL]: 'Iowa, USA',
  [Regions.US_EAST]: 'South Carolina, USA',
  [Regions.US_WEST]: 'Oregon, USA',
  [Regions.EUROPE_WEST]: 'Belgium, Europe',
  [Regions.ASIA_EAST]: 'Taiwan, Asia',
};

// ============================================
// WebSocket Event Types
// ============================================

export const WsEventTypes = {
  // Client events
  SUBSCRIBE: 'subscribe',
  UNSUBSCRIBE: 'unsubscribe',
  AGENT_DISPATCH: 'agent:dispatch',
  ARTIFACT_APPROVE: 'artifact:approve',
  ARTIFACT_REJECT: 'artifact:reject',

  // Server events
  INSTANCE_STATUS: 'instance:status',
  AGENT_STATUS: 'agent:status',
  AGENT_LOG: 'agent:log',
  ARTIFACT_CREATED: 'artifact:created',
  ARTIFACT_UPDATED: 'artifact:updated',
  ERROR: 'error',
  CONNECTED: 'connected',
} as const;

// ============================================
// Redis Channels
// ============================================

export const RedisChannels = {
  /** Instance lifecycle events */
  INSTANCE_EVENTS: 'instance:events',
  /** Agent status updates */
  AGENT_EVENTS: 'agent:events',
  /** Artifact notifications */
  ARTIFACT_EVENTS: 'artifact:events',

  /** Format instance-specific log channel */
  instanceLogs: (instanceId: string) => `instance:${instanceId}:logs`,
  /** Format agent-specific channel */
  agentChannel: (agentId: string) => `agent:${agentId}`,
  /** Format user-specific notification channel */
  userChannel: (userId: string) => `user:${userId}:notifications`,
} as const;

// ============================================
// Cache Keys
// ============================================

export const CacheKeys = {
  /** Format user session key */
  userSession: (userId: string) => `session:${userId}`,
  /** Format instance status key */
  instanceStatus: (instanceId: string) => `instance:${instanceId}:status`,
  /** Format agent status key */
  agentStatus: (agentId: string) => `agent:${agentId}:status`,
  /** Format rate limit key */
  rateLimit: (userId: string, action: string) => `ratelimit:${userId}:${action}`,
} as const;

// ============================================
// Environment
// ============================================

export const Environments = {
  DEVELOPMENT: 'development',
  TEST: 'test',
  STAGING: 'staging',
  PRODUCTION: 'production',
} as const;

export type Environment = (typeof Environments)[keyof typeof Environments];

/**
 * Check if running in development mode
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === Environments.DEVELOPMENT;
}

/**
 * Check if running in production mode
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === Environments.PRODUCTION;
}

/**
 * Check if running in test mode
 */
export function isTest(): boolean {
  return process.env.NODE_ENV === Environments.TEST;
}

/**
 * Get current environment
 */
export function getEnvironment(): Environment {
  const env = process.env.NODE_ENV;
  if (
    env === Environments.DEVELOPMENT ||
    env === Environments.TEST ||
    env === Environments.STAGING ||
    env === Environments.PRODUCTION
  ) {
    return env;
  }
  return Environments.DEVELOPMENT;
}
