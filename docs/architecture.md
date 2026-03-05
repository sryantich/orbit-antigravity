# Orbit Platform Architecture

## Overview

Orbit is a mobile-first PWA platform for orchestrating Google Antigravity AI agents. It enables developers to deploy headless workspaces, manage agent tasks, and review artifacts from their phones.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         ORBIT PLATFORM                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │   Frontend   │  │   Backend    │  │   Keycloak   │               │
│  │   (PWA)      │  │   (API)      │  │   (Auth)     │               │
│  │   :3000      │  │   :4000      │  │   :8080      │               │
│  └──────┬───────┘  └──────┬───────┘  └──────────────┘               │
│         │                 │                                          │
│         │    WebSocket    │                                          │
│         └────────┬────────┘                                          │
│                  │                                                   │
│         ┌────────▼────────┐  ┌──────────────┐                       │
│         │ Session Gateway │  │  PostgreSQL  │                       │
│         │ (Orchestrator)  │──│   :5432      │                       │
│         └────────┬────────┘  └──────────────┘                       │
│                  │                                                   │
│    ┌─────────────┼─────────────┐                                    │
│    │             │             │                                    │
│    ▼             ▼             ▼                                    │
│ ┌──────┐     ┌──────┐     ┌──────┐                                 │
│ │ AG-1 │     │ AG-2 │     │ AG-N │  Antigravity Containers         │
│ │(DinD)│     │(DinD)│     │(DinD)│  (Headless Linux + Antigravity) │
│ └──────┘     └──────┘     └──────┘                                 │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Services

### Frontend (services/web)

- **Technology**: React 18 + Vite + TypeScript + Tailwind CSS
- **Key Features**:
  - Mobile-first PWA with VS Code dark theme
  - Real-time WebSocket updates
  - Offline capability via Service Worker
  - Zustand for state management
- **Views**: Dashboard, Instances, Spawn Agent, Artifacts, Settings

### Backend API (services/api)

- **Technology**: Fastify + TypeScript + Prisma
- **Key Features**:
  - RESTful API endpoints
  - WebSocket for real-time events
  - JWT authentication via Keycloak
  - Rate limiting

### Orchestrator (services/orchestrator)

- **Technology**: Node.js + TypeScript + Dockerode
- **Key Features**:
  - Container lifecycle management
  - Agent dispatch and monitoring
  - Health checks with auto-recovery
  - Redis pub/sub for events

### Antigravity Base (services/antigravity-base)

- **Technology**: Debian + Xvfb + Chromium + Node.js
- **Key Features**:
  - Headless browser environment
  - Chrome DevTools Protocol (CDP)
  - Antigravity daemon

## Data Flow

1. **User dispatches agent** via PWA
2. **API creates agent record** in PostgreSQL
3. **API notifies Orchestrator** to start agent
4. **Orchestrator executes** agent in container
5. **Agent generates artifact** (plan/diff/screenshot)
6. **Orchestrator publishes** artifact via Redis
7. **API broadcasts** to WebSocket clients
8. **PWA displays** artifact for review
9. **User approves/rejects** artifact
10. **Agent continues** or revises based on feedback

## Database Schema

- **User**: Keycloak-linked user accounts
- **Instance**: Containerized workspace instances
- **Agent**: AI agent task records
- **Artifact**: Generated artifacts (plans, diffs, screenshots)

## Deployment Options

### Local Development

```bash
docker compose up -d
```

### Google Cloud Run (Recommended)

- Terraform configuration in `infra/terraform/`
- Fully managed, scales to zero
- Cloud SQL + Memorystore

### Kubernetes (GKE)

- K8s manifests in `infra/k8s/`
- Kustomize for environment overlays
- Suitable for high-scale deployments

## Security Considerations

- OAuth2/OIDC via Keycloak
- JWT tokens with httpOnly cookies
- Container isolation with resource limits
- Network namespacing for agents
- Secret Manager for credentials
