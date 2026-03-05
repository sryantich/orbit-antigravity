#!/bin/bash
set -e

echo "Cleaning Orbit project..."

# Remove node_modules
echo "Removing node_modules..."
find . -name "node_modules" -type d -prune -exec rm -rf {} + 2>/dev/null || true

# Remove build artifacts
echo "Removing build artifacts..."
find . -name "dist" -type d -prune -exec rm -rf {} + 2>/dev/null || true
find . -name "build" -type d -prune -exec rm -rf {} + 2>/dev/null || true
find . -name ".next" -type d -prune -exec rm -rf {} + 2>/dev/null || true

# Remove test artifacts
echo "Removing test artifacts..."
find . -name "coverage" -type d -prune -exec rm -rf {} + 2>/dev/null || true
find . -name "test-results" -type d -prune -exec rm -rf {} + 2>/dev/null || true
find . -name "playwright-report" -type d -prune -exec rm -rf {} + 2>/dev/null || true

# Remove cache
echo "Removing cache..."
find . -name ".cache" -type d -prune -exec rm -rf {} + 2>/dev/null || true
find . -name ".turbo" -type d -prune -exec rm -rf {} + 2>/dev/null || true
rm -rf .eslintcache 2>/dev/null || true

# Remove package locks (optional, uncomment if needed)
# echo "Removing package-lock.json files..."
# find . -name "package-lock.json" -type f -delete 2>/dev/null || true

echo ""
echo "Clean complete!"
echo ""
echo "Run 'npm install' to reinstall dependencies."
