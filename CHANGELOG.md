# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Initial project structure with monorepo setup
- Frontend PWA with React, Vite, and Tailwind CSS
- Backend API with Fastify and Prisma
- Container orchestration service
- Antigravity base container image
- Shared types package
- Docker Compose for local development
- Terraform configuration for GCP deployment
- Kubernetes manifests for GKE deployment
- Keycloak realm configuration
- GitHub Actions CI/CD pipelines
- Unit tests with Vitest
- E2E tests with Playwright
- ESLint and Prettier configuration

### Security

- OAuth2/OIDC authentication via Keycloak
- JWT token handling with httpOnly cookies
- Rate limiting on API endpoints
- Container isolation for agent workloads

## [0.1.0] - 2026-03-04

### Added

- Initial release
- Core platform functionality:
  - Instance management (create, list, delete)
  - Agent dispatch and lifecycle management
  - Artifact review workflow (approve/reject)
  - Real-time WebSocket updates
- Mobile-first PWA design
- VS Code dark theme styling
- GCP infrastructure as code

---

[Unreleased]: https://github.com/antigravity/orbit/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/antigravity/orbit/releases/tag/v0.1.0
