#!/bin/bash
set -e

echo "========================================"
echo "Orbit Build Verification"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

FAILED=0

step() {
  echo -e "${YELLOW}▶ $1${NC}"
}

success() {
  echo -e "${GREEN}✓ $1${NC}"
}

fail() {
  echo -e "${RED}✗ $1${NC}"
  FAILED=1
}

# Check Node version
step "Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -ge 20 ]; then
  success "Node.js $NODE_VERSION"
else
  fail "Node.js 20+ required, found $NODE_VERSION"
fi

# Install dependencies
step "Installing dependencies..."
if npm ci --silent 2>/dev/null || npm install --silent; then
  success "Dependencies installed"
else
  fail "Failed to install dependencies"
fi

# Type checking
step "Running type check..."
if npm run typecheck 2>/dev/null; then
  success "Type check passed"
else
  fail "Type check failed"
fi

# Linting
step "Running linter..."
if npm run lint 2>/dev/null; then
  success "Linting passed"
else
  fail "Linting failed"
fi

# Format check
step "Checking code formatting..."
if npm run format:check 2>/dev/null; then
  success "Formatting check passed"
else
  fail "Formatting issues found (run 'npm run format' to fix)"
fi

# Build shared package first
step "Building shared package..."
if npm run build -w @orbit/shared 2>/dev/null; then
  success "Shared package built"
else
  fail "Shared package build failed"
fi

# Build all packages
step "Building all packages..."
if npm run build 2>/dev/null; then
  success "All packages built"
else
  fail "Build failed"
fi

# Run tests
step "Running tests..."
if npm test 2>/dev/null; then
  success "All tests passed"
else
  fail "Tests failed"
fi

echo ""
echo "========================================"
if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}All checks passed!${NC}"
  echo "========================================"
  exit 0
else
  echo -e "${RED}Some checks failed!${NC}"
  echo "========================================"
  exit 1
fi
