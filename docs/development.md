# Development Guide

## Project Structure

```
orbit/
├── packages/
│   └── shared/           # Shared types and utilities
├── services/
│   ├── api/              # Backend API (Fastify)
│   ├── orchestrator/     # Container management
│   ├── web/              # Frontend PWA (React)
│   └── antigravity-base/ # Base container image
├── e2e/                  # End-to-end tests
├── infra/
│   ├── terraform/        # GCP infrastructure
│   ├── k8s/              # Kubernetes manifests
│   └── monitoring/       # Prometheus/Grafana
├── scripts/              # Utility scripts
└── docs/                 # Documentation
```

## Technology Stack

### Backend

- **Runtime:** Node.js 20
- **Framework:** Fastify 4
- **Database:** PostgreSQL 16 + Prisma ORM
- **Cache:** Redis
- **Auth:** Keycloak (OAuth2/OIDC)

### Frontend

- **Framework:** React 18
- **Build:** Vite 5
- **Styling:** Tailwind CSS
- **State:** Zustand + React Query
- **PWA:** vite-plugin-pwa

### Infrastructure

- **Containers:** Docker + Docker-in-Docker
- **Cloud:** Google Cloud Platform
- **IaC:** Terraform

## Getting Started

### Prerequisites

```bash
# Required
node --version  # >= 20.0.0
docker --version
npm --version   # >= 10.0.0

# Optional
gcloud --version
terraform --version
```

### Setup

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run db:generate -w @orbit/api

# Start development stack
docker compose up -d

# Run database migrations
npm run db:push

# Seed development data (optional)
npm run db:seed
```

## Development Workflow

### Running Services

```bash
# All services via Docker
docker compose up

# Individual services for hot reload
npm run dev:api         # API on :4000
npm run dev:web         # Frontend on :3000
npm run dev:orchestrator # Orchestrator on :5000
```

### Code Quality

```bash
# Lint all packages
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type check
npm run typecheck
```

### Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific workspace
npm test -w @orbit/api
npm test -w @orbit/web

# E2E tests
npm run test:e2e

# Watch mode
npm run test:watch -w @orbit/web
```

### Database

```bash
# Push schema changes (development)
npm run db:push

# Create migration
./scripts/db-migrate.sh migrate add_new_field

# Apply migrations (production)
./scripts/db-migrate.sh deploy

# Open Prisma Studio
npm run db:studio

# Reset database
./scripts/db-migrate.sh reset
```

## Code Style

### TypeScript

- Use strict mode
- Prefer `interface` over `type` for objects
- Use explicit return types for functions
- Avoid `any`, use `unknown` if needed

```typescript
// Good
interface User {
  id: string;
  email: string;
}

function getUser(id: string): Promise<User | null> {
  // ...
}

// Avoid
type User = { id: string; email: string };
const getUser = async (id) => {
  /* ... */
};
```

### React Components

- Use functional components with hooks
- Prefer named exports
- Keep components small and focused

```tsx
// Good
export function UserCard({ user }: { user: User }) {
  return (
    <div className="rounded-lg bg-ag-surface p-4">
      <h3>{user.name}</h3>
    </div>
  );
}

// Avoid
export default class UserCard extends React.Component {
  /* ... */
}
```

### File Naming

- Components: `PascalCase.tsx`
- Hooks: `useCamelCase.ts`
- Utils: `camelCase.ts`
- Tests: `*.test.ts` or `*.test.tsx`

## Adding Features

### New API Endpoint

1. Add route handler in `services/api/src/routes/`
2. Add validation schema with Zod
3. Register route in `services/api/src/index.ts`
4. Add tests in `services/api/tests/`
5. Update API documentation

### New Component

1. Create component in `services/web/src/components/`
2. Export from `components/index.ts`
3. Add tests in same directory
4. Use in pages as needed

### New Page

1. Create page in `services/web/src/pages/`
2. Export from `pages/index.ts`
3. Add route in `App.tsx`
4. Add navigation link if needed

## Debugging

### API

```bash
# View logs
docker compose logs -f api

# Debug mode
DEBUG=* npm run dev:api
```

### Frontend

- React DevTools browser extension
- Network tab for API calls
- Console for errors

### Database

```bash
# Connect to PostgreSQL
docker compose exec db psql -U orbit

# View queries
npm run db:studio
```

## Commit Guidelines

Follow conventional commits:

```
feat: add user authentication
fix: resolve websocket reconnection issue
docs: update API documentation
test: add agent dispatch tests
refactor: simplify container manager
chore: update dependencies
```

## Pull Request Process

1. Create feature branch from `develop`
2. Make changes with tests
3. Ensure all checks pass:
   - `npm run lint`
   - `npm test`
   - `npm run typecheck`
4. Create PR with description
5. Request review
6. Merge after approval

## Resources

- [Fastify Documentation](https://www.fastify.io/docs/latest/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Zustand](https://github.com/pmndrs/zustand)
