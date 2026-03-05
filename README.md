# Orbit by Antigravity

> Mobile-first orchestration platform for Antigravity AI agents

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen)
![Docker](https://img.shields.io/badge/docker-ready-blue)
![TypeScript](https://img.shields.io/badge/typescript-5.4-blue)
![React](https://img.shields.io/badge/react-18-61dafb)
![Tests](https://img.shields.io/badge/tests-32%2B-success)

## Overview

Orbit enables developers to orchestrate autonomous AI agents from their phones. Deploy headless workspaces, assign coding tasks, and review artifacts on the go.

**Key Features:**

- Deploy headless Antigravity containers on demand
- Dispatch AI agents with natural language prompts
- Review plans, diffs, and screenshots from mobile
- Approve or reject artifacts with feedback
- Real-time WebSocket updates

## Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose

### Local Development

```bash
# Clone and install
git clone https://github.com/antigravity/orbit.git
cd orbit
npm install

# Start services
docker compose up -d

# Initialize database
npm run db:push -w @orbit/api

# Access the app
open http://localhost:3000
```

### Services

| Service    | URL                   | Description        |
| ---------- | --------------------- | ------------------ |
| Web        | http://localhost:3000 | PWA Frontend       |
| API        | http://localhost:4000 | Backend API        |
| Keycloak   | http://localhost:8080 | Auth (admin/admin) |
| PostgreSQL | localhost:5432        | Database           |
| Redis      | localhost:6379        | Cache & Pub/Sub    |

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   PWA Web   │────▶│   API       │────▶│ Orchestrator │
│   (React)   │     │  (Fastify)  │     │  (Docker)    │
└─────────────┘     └─────────────┘     └──────────────┘
                           │                    │
                           ▼                    ▼
                    ┌─────────────┐     ┌──────────────┐
                    │ PostgreSQL  │     │  Antigravity │
                    │   + Redis   │     │  Containers  │
                    └─────────────┘     └──────────────┘
```

## Project Structure

```
orbit/
├── packages/shared/          # Shared types & utilities
├── services/
│   ├── api/                  # Fastify backend
│   ├── orchestrator/         # Container management
│   ├── web/                  # React PWA
│   └── antigravity-base/     # Agent container image
├── infra/
│   ├── terraform/            # GCP infrastructure
│   └── k8s/                  # Kubernetes manifests
└── docs/                     # Documentation
```

## Deployment

### Google Cloud Run

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values
terraform init
terraform apply
```

### Kubernetes (GKE)

```bash
cd infra/k8s
cp secrets.env.example secrets.env
# Edit secrets.env with your values
kubectl apply -k .
```

## Environment Variables

See [.env.example](.env.example) for all configuration options.

Key variables:

- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - Secret for JWT signing
- `KEYCLOAK_URL` - Keycloak server URL

## Documentation

- [API Reference](docs/api.md) - Complete API documentation
- [Deployment Guide](docs/deployment.md) - Production deployment
- [Development Guide](docs/development.md) - Local development setup
- [Architecture](docs/architecture.md) - System design
- [Troubleshooting](docs/troubleshooting.md) - Common issues and solutions

## Scripts

```bash
npm run setup          # Initial development setup
npm run dev            # Start all services via Docker
npm run test           # Run all tests
npm run lint           # Run linter
npm run typecheck      # TypeScript type checking
npm run build          # Build all packages
npm run health         # Check service health
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup and guidelines.

## Security

See [SECURITY.md](SECURITY.md) for security policy and reporting vulnerabilities.

## License

MIT License - see [LICENSE](LICENSE) for details.

---

Built with Antigravity
