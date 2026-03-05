// ============================================
// Enums
// ============================================

export enum InstanceStatus {
  PROVISIONING = 'PROVISIONING',
  RUNNING = 'RUNNING',
  STOPPED = 'STOPPED',
  ERROR = 'ERROR',
}

export enum AgentStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  AWAITING_APPROVAL = 'AWAITING_APPROVAL',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum ArtifactType {
  PLAN = 'PLAN',
  DIFF = 'DIFF',
  SCREENSHOT = 'SCREENSHOT',
  LOG = 'LOG',
}

export enum ArtifactStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

// ============================================
// Core Entity Types
// ============================================

export interface User {
  id: string;
  email: string;
  keycloakId: string;
  createdAt: Date;
}

export interface Instance {
  id: string;
  name: string;
  containerId: string | null;
  status: InstanceStatus;
  region: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Agent {
  id: string;
  name: string;
  prompt: string;
  status: AgentStatus;
  instanceId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Artifact {
  id: string;
  type: ArtifactType;
  content: ArtifactContent;
  status: ArtifactStatus;
  agentId: string;
  createdAt: Date;
}

// ============================================
// Artifact Content Types
// ============================================

export interface PlanContent {
  title: string;
  steps: PlanStep[];
  filesAffected: string[];
}

export interface PlanStep {
  id: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface DiffContent {
  filePath: string;
  hunks: DiffHunk[];
  additions: number;
  deletions: number;
}

export interface DiffHunk {
  header: string;
  lines: DiffLine[];
}

export interface DiffLine {
  type: 'context' | 'addition' | 'deletion';
  content: string;
  lineNumber: number;
}

export interface ScreenshotContent {
  url: string;
  timestamp: Date;
  viewport: { width: number; height: number };
}

export interface LogContent {
  entries: LogEntry[];
}

export interface LogEntry {
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
}

export type ArtifactContent = PlanContent | DiffContent | ScreenshotContent | LogContent;

// ============================================
// API Request/Response Types
// ============================================

export interface CreateInstanceRequest {
  name: string;
  region?: string;
}

export interface CreateInstanceResponse {
  instance: Instance;
}

export interface DispatchAgentRequest {
  instanceId: string;
  name: string;
  prompt: string;
  context?: AgentContext;
  autoApprove?: boolean;
}

export interface AgentContext {
  files?: string[];
  mcpConnections?: McpConnection[];
}

export interface McpConnection {
  type: 'google-drive' | 'bigquery' | 'alloydb' | 'jira' | 'github';
  resourceId: string;
  label: string;
}

export interface DispatchAgentResponse {
  agent: Agent;
}

export interface ApproveArtifactRequest {
  artifactId: string;
}

export interface RejectArtifactRequest {
  artifactId: string;
  feedback?: string;
}

// ============================================
// Paginated Response
// ============================================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ============================================
// API Error
// ============================================

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
