# Troubleshooting Guide

## Common Issues

### Installation

#### `npm install` fails with permission errors

```bash
# Fix npm permissions
sudo chown -R $(whoami) ~/.npm
npm cache clean --force
npm install
```

#### Node version mismatch

```bash
# Check version
node --version

# Use nvm to switch
nvm install 20
nvm use 20
```

### Docker

#### Containers won't start

```bash
# Check Docker is running
docker info

# View container logs
docker compose logs -f

# Restart all containers
docker compose down
docker compose up -d
```

#### Port already in use

```bash
# Find process using port
lsof -i :4000

# Kill process
kill -9 <PID>

# Or change port in .env
API_PORT=4001
```

#### Docker-in-Docker issues

```bash
# Verify DinD is running
docker compose exec dind docker info

# Check certificates
ls -la ./certs/client/
```

### Database

#### Connection refused

```bash
# Check PostgreSQL is running
docker compose ps db

# View database logs
docker compose logs db

# Restart database
docker compose restart db
```

#### Migration errors

```bash
# Reset database (WARNING: deletes all data)
./scripts/db-migrate.sh reset

# Or manually fix
docker compose exec db psql -U orbit -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
npm run db:push
```

#### Prisma client out of sync

```bash
# Regenerate client
npm run db:generate -w @orbit/api

# Or full rebuild
npm run clean -w @orbit/api
npm run build -w @orbit/api
```

### API

#### JWT errors

- Verify `JWT_SECRET` is set in `.env`
- Check token hasn't expired
- Ensure Keycloak is configured correctly

```bash
# Test JWT manually
curl -H "Authorization: Bearer <token>" http://localhost:4000/api/auth/me
```

#### CORS errors

- Check `CORS_ORIGIN` in `.env`
- Verify frontend URL matches allowed origins
- Check browser console for specific error

#### Rate limiting

```bash
# Check current limits
curl -I http://localhost:4000/api/instances

# Look for X-RateLimit-* headers
```

### Frontend

#### Blank page / React errors

```bash
# Clear browser cache
# Check browser console for errors

# Rebuild frontend
npm run clean -w @orbit/web
npm run build -w @orbit/web
```

#### WebSocket connection fails

- Check `VITE_WS_URL` in `.env`
- Verify API server is running
- Check browser console for connection errors

```javascript
// Debug in browser console
const ws = new WebSocket('ws://localhost:4000/ws');
ws.onopen = () => console.log('Connected');
ws.onerror = (e) => console.error('Error', e);
```

#### PWA not updating

```bash
# Clear service worker
# In browser DevTools > Application > Service Workers > Unregister

# Or in code
navigator.serviceWorker.getRegistrations().then(function(registrations) {
  for(let registration of registrations) {
    registration.unregister();
  }
});
```

### Keycloak

#### Login redirect fails

- Verify `KEYCLOAK_URL` is accessible
- Check realm and client configuration
- Verify redirect URIs in Keycloak client settings

```bash
# Test Keycloak health
curl http://localhost:8080/health/ready
```

#### User not found after login

- Check user is created in Keycloak
- Verify email is synced to database
- Check API logs for JWT parsing errors

### Orchestrator

#### Container creation fails

```bash
# Check Docker connection
docker compose exec orchestrator curl http://dind:2376/version

# View orchestrator logs
docker compose logs orchestrator

# Check image exists
docker compose exec dind docker images | grep antigravity
```

#### Agent dispatch timeout

- Increase timeout in orchestrator config
- Check container resources (memory/CPU)
- Verify Antigravity CLI is installed in base image

### Testing

#### Tests fail locally but pass in CI

```bash
# Run with same environment
NODE_ENV=test npm test

# Clear test cache
npm run clean
npm test
```

#### E2E tests timeout

```bash
# Increase timeout
npx playwright test --timeout=60000

# Run in headed mode for debugging
npx playwright test --headed

# Debug specific test
npx playwright test tests/auth.spec.ts --debug
```

### Build & Deploy

#### TypeScript errors

```bash
# Full type check
npm run typecheck

# Check specific package
npx tsc --noEmit -p services/api/tsconfig.json
```

#### Docker build fails

```bash
# Build with no cache
docker compose build --no-cache

# Build specific service
docker compose build api
```

#### GCP deployment fails

```bash
# Check authentication
gcloud auth list

# Verify project
gcloud config get-value project

# Check Cloud Run logs
gcloud run services logs read orbit-api --region us-central1
```

## Getting Help

1. Check existing [GitHub Issues](https://github.com/antigravity/orbit/issues)
2. Search error message in docs
3. Ask in team Slack channel
4. Create new issue with:
   - Error message
   - Steps to reproduce
   - Environment details
   - Relevant logs

## Debug Mode

Enable verbose logging:

```bash
# API
DEBUG=* npm run dev:api

# Frontend
VITE_DEBUG=true npm run dev:web

# Orchestrator
DEBUG=dockerode:* npm run dev:orchestrator
```

## Health Checks

Quick system verification:

```bash
# All services
./scripts/health-check.sh

# Individual checks
curl http://localhost:4000/health
curl http://localhost:5000/health
curl http://localhost:3000
```
