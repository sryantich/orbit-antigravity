#!/bin/bash
# Health check script for Orbit services

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

check_service() {
  local name=$1
  local url=$2

  if curl -sf "$url" > /dev/null 2>&1; then
    echo -e "${GREEN}[OK]${NC} $name"
    return 0
  else
    echo -e "${RED}[FAIL]${NC} $name"
    return 1
  fi
}

echo "Checking Orbit services..."
echo ""

FAILED=0

check_service "API Server" "http://localhost:4000/health" || FAILED=1
check_service "API Ready" "http://localhost:4000/health/ready" || FAILED=1
check_service "Orchestrator" "http://localhost:5000/health" || FAILED=1
check_service "Frontend" "http://localhost:3000" || FAILED=1
check_service "Keycloak" "http://localhost:8080/health/ready" || FAILED=1

echo ""

# Check Docker services
echo "Checking Docker containers..."
if docker compose ps --format json 2>/dev/null | head -1 > /dev/null; then
  docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}" | tail -n +2
else
  docker compose ps 2>/dev/null || echo "Docker Compose not running"
fi

echo ""

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}All services healthy${NC}"
  exit 0
else
  echo -e "${YELLOW}Some services are not healthy${NC}"
  exit 1
fi
