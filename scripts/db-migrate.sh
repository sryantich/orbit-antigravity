#!/bin/bash
set -e

# Database migration script for Orbit
# Usage: ./scripts/db-migrate.sh [command]
# Commands:
#   push     - Push schema to database (development)
#   deploy   - Deploy migrations (production)
#   reset    - Reset database and apply migrations
#   seed     - Seed database with test data
#   studio   - Open Prisma Studio

cd "$(dirname "$0")/../services/api"

case "${1:-push}" in
  push)
    echo "Pushing schema to database..."
    npx prisma db push
    ;;
  deploy)
    echo "Deploying migrations..."
    npx prisma migrate deploy
    ;;
  reset)
    echo "Resetting database..."
    npx prisma migrate reset --force
    ;;
  seed)
    echo "Seeding database..."
    npx tsx prisma/seed.ts
    ;;
  studio)
    echo "Opening Prisma Studio..."
    npx prisma studio
    ;;
  generate)
    echo "Generating Prisma client..."
    npx prisma generate
    ;;
  migrate)
    echo "Creating migration..."
    npx prisma migrate dev --name "${2:-migration}"
    ;;
  *)
    echo "Unknown command: $1"
    echo "Available commands: push, deploy, reset, seed, studio, generate, migrate"
    exit 1
    ;;
esac

echo "Done!"
