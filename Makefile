.PHONY: help dev dev-down build test lint format clean db-push db-migrate docker-build

# Default target
help:
	@echo "Orbit by Antigravity - Development Commands"
	@echo ""
	@echo "Development:"
	@echo "  make dev          Start local development stack"
	@echo "  make dev-down     Stop local development stack"
	@echo "  make logs         View container logs"
	@echo ""
	@echo "Build & Test:"
	@echo "  make build        Build all services"
	@echo "  make test         Run all tests"
	@echo "  make test-e2e     Run E2E tests"
	@echo "  make lint         Run ESLint"
	@echo "  make format       Format code with Prettier"
	@echo ""
	@echo "Database:"
	@echo "  make db-push      Push Prisma schema to database"
	@echo "  make db-migrate   Run database migrations"
	@echo "  make db-studio    Open Prisma Studio"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-build Build all Docker images"
	@echo "  make docker-push  Push images to registry"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean        Remove build artifacts"

# Development
dev:
	docker compose up -d
	@echo "Services starting..."
	@echo "  Web:      http://localhost:3000"
	@echo "  API:      http://localhost:4000"
	@echo "  Keycloak: http://localhost:8080"

dev-down:
	docker compose down

logs:
	docker compose logs -f

# Build & Test
build:
	npm run build

test:
	npm run test

test-e2e:
	npm run test:e2e

lint:
	npm run lint

format:
	npm run format

typecheck:
	npm run typecheck

# Database
db-push:
	npm run db:push

db-migrate:
	npm run db:migrate

db-studio:
	npm run db:studio

# Docker
docker-build:
	docker build -t orbit-api:latest ./services/api
	docker build -t orbit-orchestrator:latest ./services/orchestrator
	docker build -t orbit-web:latest ./services/web
	docker build -t orbit-antigravity-base:latest ./services/antigravity-base

docker-push:
	@echo "Push requires GCP_PROJECT_ID and GCP_REGION env vars"
	docker tag orbit-api:latest $(GCP_REGION)-docker.pkg.dev/$(GCP_PROJECT_ID)/orbit/api:latest
	docker tag orbit-orchestrator:latest $(GCP_REGION)-docker.pkg.dev/$(GCP_PROJECT_ID)/orbit/orchestrator:latest
	docker tag orbit-web:latest $(GCP_REGION)-docker.pkg.dev/$(GCP_PROJECT_ID)/orbit/web:latest
	docker push $(GCP_REGION)-docker.pkg.dev/$(GCP_PROJECT_ID)/orbit/api:latest
	docker push $(GCP_REGION)-docker.pkg.dev/$(GCP_PROJECT_ID)/orbit/orchestrator:latest
	docker push $(GCP_REGION)-docker.pkg.dev/$(GCP_PROJECT_ID)/orbit/web:latest

# Cleanup
clean:
	npm run clean
	rm -rf node_modules
	rm -rf coverage
	rm -rf test-results
	rm -rf playwright-report

# Install dependencies
install:
	npm install
	cd e2e && npx playwright install --with-deps chromium
