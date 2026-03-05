# Orbit API Documentation

## Overview

The Orbit API provides endpoints for managing Antigravity AI agent instances, dispatching tasks, and reviewing artifacts.

**Base URL:** `https://api.orbit.antigravity.dev` (production) or `http://localhost:4000` (development)

**Authentication:** All endpoints (except `/health`) require a valid JWT token in the `Authorization` header.

## Authentication

### Login

Redirects to Keycloak for OAuth2 authentication.

```
GET /api/auth/login
```

### Callback

Handles OAuth2 callback and sets session cookie.

```
GET /api/auth/callback?code={code}&state={state}
```

### Logout

Clears session and redirects to Keycloak logout.

```
POST /api/auth/logout
```

### Get Current User

Returns the authenticated user's profile.

```
GET /api/auth/me
```

**Response:**

```json
{
  "user": {
    "id": "cuid",
    "email": "user@example.com",
    "keycloakId": "uuid"
  }
}
```

## Instances

### List Instances

Returns all instances for the authenticated user.

```
GET /api/instances
```

**Response:**

```json
{
  "instances": [
    {
      "id": "cuid",
      "name": "My Workspace",
      "status": "RUNNING",
      "region": "us-central1",
      "containerId": "docker-id",
      "createdAt": "2024-01-01T00:00:00Z",
      "agents": [...]
    }
  ]
}
```

### Create Instance

Creates a new Antigravity container instance.

```
POST /api/instances
Content-Type: application/json

{
  "name": "My Workspace",
  "region": "us-central1"
}
```

**Response:** `201 Created`

```json
{
  "instance": {
    "id": "cuid",
    "name": "My Workspace",
    "status": "PROVISIONING",
    "region": "us-central1"
  }
}
```

### Get Instance

Returns details for a specific instance.

```
GET /api/instances/:id
```

### Delete Instance

Terminates and removes an instance.

```
DELETE /api/instances/:id
```

### Stream Instance Logs

Server-Sent Events stream of instance logs.

```
GET /api/instances/:id/logs
Accept: text/event-stream
```

## Agents

### List Agents

Returns agents, optionally filtered by instance or status.

```
GET /api/agents?instanceId={id}&status={status}
```

**Query Parameters:**

- `instanceId` (optional): Filter by instance
- `status` (optional): Filter by status (PENDING, RUNNING, AWAITING_APPROVAL, COMPLETED, FAILED)

### Dispatch Agent

Creates and dispatches a new agent task.

```
POST /api/agents
Content-Type: application/json

{
  "instanceId": "cuid",
  "name": "Feature Implementation",
  "prompt": "Implement user authentication with JWT",
  "context": {
    "files": ["src/auth.ts"],
    "mcpConnections": []
  },
  "autoApprove": false
}
```

### Get Agent

Returns details for a specific agent.

```
GET /api/agents/:id
```

### Approve Agent

Approves a pending artifact and resumes the agent.

```
POST /api/agents/:id/approve
Content-Type: application/json

{
  "artifactId": "cuid"  // optional, uses latest pending
}
```

### Reject Agent

Rejects a pending artifact with optional feedback.

```
POST /api/agents/:id/reject
Content-Type: application/json

{
  "artifactId": "cuid",  // optional
  "feedback": "Please use a different approach"
}
```

### Stop Agent

Stops a running agent.

```
POST /api/agents/:id/stop
```

## Artifacts

### List Artifacts

Returns artifacts with pagination and filtering.

```
GET /api/artifacts?agentId={id}&type={type}&status={status}&page={n}&pageSize={n}
```

**Query Parameters:**

- `agentId` (optional): Filter by agent
- `type` (optional): PLAN, DIFF, SCREENSHOT, LOG
- `status` (optional): PENDING, APPROVED, REJECTED
- `page` (optional): Page number (default: 1)
- `pageSize` (optional): Items per page (default: 20)

### Get Artifact

Returns details for a specific artifact including content.

```
GET /api/artifacts/:id
```

**Response:**

```json
{
  "artifact": {
    "id": "cuid",
    "type": "DIFF",
    "status": "PENDING",
    "content": {
      "filename": "src/auth.ts",
      "additions": 45,
      "deletions": 12,
      "hunks": [...]
    },
    "agent": {...},
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

## WebSocket

Connect to `/ws` for real-time updates.

### Client Events

```json
{ "type": "subscribe", "payload": { "instanceId": "cuid" } }
{ "type": "unsubscribe", "payload": { "instanceId": "cuid" } }
```

### Server Events

```json
{ "type": "instance:status", "payload": { "instanceId": "...", "status": "RUNNING" } }
{ "type": "agent:status", "payload": { "agentId": "...", "status": "RUNNING" } }
{ "type": "agent:log", "payload": { "agentId": "...", "message": "..." } }
{ "type": "artifact:created", "payload": { "artifact": {...} } }
```

## Health Checks

### Liveness

```
GET /health/live
```

### Readiness

```
GET /health/ready
```

### General Health

```
GET /health
```

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

**Common Status Codes:**

- `400` - Bad Request (validation error)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error
