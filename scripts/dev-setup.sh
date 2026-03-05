#!/bin/bash
set -e

echo "Setting up Orbit development environment..."

# Check prerequisites
command -v docker >/dev/null 2>&1 || { echo "Docker is required but not installed."; exit 1; }
command -v node >/dev/null 2>&1 || { echo "Node.js is required but not installed."; exit 1; }

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
  echo "Node.js 20 or higher is required. Found: $(node -v)"
  exit 1
fi

echo "Prerequisites OK"

# Copy environment files if they don't exist
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env file from .env.example"
fi

# Install dependencies
echo "Installing dependencies..."
npm install

# Generate Prisma client
echo "Generating Prisma client..."
cd services/api && npx prisma generate && cd ../..

# Start infrastructure services
echo "Starting infrastructure services (db, redis, keycloak)..."
docker compose up -d db redis keycloak

# Wait for database
echo "Waiting for PostgreSQL to be ready..."
until docker compose exec -T db pg_isready -U orbit 2>/dev/null; do
  sleep 1
done
echo "PostgreSQL is ready"

# Run database migrations
echo "Running database migrations..."
cd services/api && npx prisma db push && cd ../..

# Seed database (optional)
if [ "$1" = "--seed" ]; then
  echo "Seeding database..."
  cd services/api && npm run db:seed && cd ../..
fi

echo ""
echo "Development environment is ready!"
echo ""
echo "To start all services:"
echo "  docker compose up"
echo ""
echo "Or start services individually:"
echo "  npm run dev -w @orbit/api        # Backend API"
echo "  npm run dev -w @orbit/web        # Frontend PWA"
echo "  npm run dev -w @orbit/orchestrator # Container orchestrator"
echo ""
echo "Access points:"
echo "  Frontend:  http://localhost:3000"
echo "  API:       http://localhost:4000"
echo "  API Docs:  http://localhost:4000/docs"
echo "  Keycloak:  http://localhost:8080 (admin/admin)"
echo ""
