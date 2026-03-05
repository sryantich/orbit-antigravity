# Contributing to Orbit

Thank you for your interest in contributing to Orbit!

## Development Setup

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- Git

### Getting Started

1. Clone the repository:

   ```bash
   git clone https://github.com/antigravity/orbit.git
   cd orbit
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development stack:

   ```bash
   docker compose up -d
   ```

4. Initialize the database:

   ```bash
   npm run db:push -w @orbit/api
   ```

5. Access the services:
   - Web: http://localhost:3000
   - API: http://localhost:4000
   - Keycloak: http://localhost:8080 (admin/admin)

## Project Structure

```
orbit/
├── packages/shared/      # Shared types and utilities
├── services/
│   ├── api/             # Backend API (Fastify)
│   ├── orchestrator/    # Container orchestration
│   ├── web/             # Frontend PWA (React)
│   └── antigravity-base/ # Base container image
└── infra/
    ├── terraform/       # GCP infrastructure
    └── k8s/            # Kubernetes manifests
```

## Development Workflow

1. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature
   ```

2. Make your changes and test locally

3. Run linting:

   ```bash
   npm run lint
   ```

4. Build all packages:

   ```bash
   npm run build
   ```

5. Submit a pull request

## Code Style

- TypeScript for all code
- ESLint for linting
- Prettier for formatting
- Conventional commits for commit messages

## Testing

```bash
# Run all tests
npm test

# Run tests for a specific workspace
npm test -w @orbit/api
```

## Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Formatting
- `refactor:` Code restructuring
- `test:` Tests
- `chore:` Maintenance

## Pull Request Process

1. Ensure all tests pass
2. Update documentation if needed
3. Add a clear description of changes
4. Request review from maintainers

## Questions?

Open an issue or reach out to the maintainers.
