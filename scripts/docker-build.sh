#!/bin/bash
set -e

# Build Docker images for Orbit services
# Usage: ./scripts/docker-build.sh [service] [--push]

REGISTRY="${REGISTRY:-}"
TAG="${TAG:-latest}"
PUSH=false

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --push)
      PUSH=true
      shift
      ;;
    --tag)
      TAG="$2"
      shift 2
      ;;
    --registry)
      REGISTRY="$2/"
      shift 2
      ;;
    *)
      SERVICE="$1"
      shift
      ;;
  esac
done

build_service() {
  local service=$1
  local image_name="${REGISTRY}orbit-${service}:${TAG}"

  echo "Building ${service}..."
  docker build -t "${image_name}" "./services/${service}"

  if [ "$PUSH" = true ]; then
    echo "Pushing ${image_name}..."
    docker push "${image_name}"
  fi
}

if [ -n "$SERVICE" ]; then
  # Build specific service
  build_service "$SERVICE"
else
  # Build all services
  for service in api orchestrator web antigravity-base; do
    build_service "$service"
  done
fi

echo ""
echo "Build complete!"
if [ "$PUSH" = true ]; then
  echo "Images pushed to registry."
fi
