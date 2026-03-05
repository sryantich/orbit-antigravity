// API endpoints
export const API_URL = import.meta.env.VITE_API_URL || '/api';
export const WS_URL = import.meta.env.VITE_WS_URL || `ws://${window.location.host}/ws`;

// Keycloak
export const KEYCLOAK_URL = import.meta.env.VITE_KEYCLOAK_URL;
export const KEYCLOAK_REALM = import.meta.env.VITE_KEYCLOAK_REALM || 'orbit';
export const KEYCLOAK_CLIENT_ID = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'orbit-web';

// Feature flags
export const FEATURES = {
  AUTO_APPROVE: import.meta.env.VITE_FEATURE_AUTO_APPROVE === 'true',
  MULTI_REGION: import.meta.env.VITE_FEATURE_MULTI_REGION === 'true',
  DARK_MODE_TOGGLE: import.meta.env.VITE_FEATURE_DARK_MODE_TOGGLE === 'true',
} as const;

// Instance statuses
export const INSTANCE_STATUS = {
  PROVISIONING: 'PROVISIONING',
  RUNNING: 'RUNNING',
  STOPPED: 'STOPPED',
  ERROR: 'ERROR',
} as const;

// Agent statuses
export const AGENT_STATUS = {
  PENDING: 'PENDING',
  RUNNING: 'RUNNING',
  AWAITING_APPROVAL: 'AWAITING_APPROVAL',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
} as const;

// Artifact types
export const ARTIFACT_TYPE = {
  PLAN: 'PLAN',
  DIFF: 'DIFF',
  SCREENSHOT: 'SCREENSHOT',
  LOG: 'LOG',
} as const;

// Artifact statuses
export const ARTIFACT_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;

// Regions
export const REGIONS = [
  { value: 'us-central1', label: 'US Central (Iowa)' },
  { value: 'us-east1', label: 'US East (South Carolina)' },
  { value: 'us-west1', label: 'US West (Oregon)' },
  { value: 'europe-west1', label: 'Europe West (Belgium)' },
  { value: 'asia-east1', label: 'Asia East (Taiwan)' },
] as const;

// Polling intervals
export const POLLING = {
  AGENTS: 5000, // 5 seconds
  INSTANCES: 10000, // 10 seconds
  PENDING_ARTIFACTS: 3000, // 3 seconds
} as const;

// Local storage keys
export const STORAGE_KEYS = {
  AUTH: 'orbit-auth',
  THEME: 'orbit-theme',
  SIDEBAR_COLLAPSED: 'orbit-sidebar-collapsed',
  RECENT_INSTANCES: 'orbit-recent-instances',
} as const;
