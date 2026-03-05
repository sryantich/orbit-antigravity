# Deployment Guide

## Overview

Orbit can be deployed to Google Cloud Platform using Cloud Run, Cloud SQL, and Memorystore. This guide covers both local development and production deployment.

## Prerequisites

- Google Cloud SDK (`gcloud`)
- Terraform >= 1.5
- Docker
- Node.js >= 20

## Local Development

### Quick Start

```bash
# Clone and setup
git clone https://github.com/antigravity/orbit.git
cd orbit

# Run setup script
./scripts/dev-setup.sh

# Start all services
docker compose up -d

# View logs
docker compose logs -f
```

### Manual Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment:**

   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

3. **Start infrastructure:**

   ```bash
   docker compose up -d db redis keycloak
   ```

4. **Run migrations:**

   ```bash
   npm run db:push
   ```

5. **Start services:**
   ```bash
   npm run dev:api        # Terminal 1
   npm run dev:web        # Terminal 2
   npm run dev:orchestrator  # Terminal 3
   ```

### Service URLs

| Service      | URL                        |
| ------------ | -------------------------- |
| Frontend     | http://localhost:3000      |
| API          | http://localhost:4000      |
| API Docs     | http://localhost:4000/docs |
| Keycloak     | http://localhost:8080      |
| Orchestrator | http://localhost:5000      |

## Production Deployment

### 1. Setup GCP Project

```bash
# Authenticate
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  redis.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com
```

### 2. Configure Terraform

```bash
cd infra/terraform

# Create terraform.tfvars
cat > terraform.tfvars <<EOF
project_id = "your-project-id"
region     = "us-central1"
environment = "production"
EOF

# Initialize and apply
terraform init
terraform plan
terraform apply
```

### 3. Build and Push Images

```bash
# Configure Docker for Artifact Registry
gcloud auth configure-docker us-central1-docker.pkg.dev

# Build and push
./scripts/docker-build.sh --registry us-central1-docker.pkg.dev/PROJECT/orbit --push
```

### 4. Deploy to Cloud Run

```bash
# Deploy via Terraform (recommended)
terraform apply

# Or manually
gcloud run deploy orbit-api \
  --image us-central1-docker.pkg.dev/PROJECT/orbit/orbit-api:latest \
  --region us-central1 \
  --platform managed
```

### 5. Configure Secrets

```bash
# Create secrets
echo -n "your-jwt-secret" | gcloud secrets create jwt-secret --data-file=-
echo -n "your-db-password" | gcloud secrets create db-password --data-file=-

# Grant access to Cloud Run service account
gcloud secrets add-iam-policy-binding jwt-secret \
  --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### 6. Configure Domain

```bash
# Map custom domain
gcloud run domain-mappings create \
  --service orbit-web \
  --domain orbit.yourdomain.com \
  --region us-central1
```

## Kubernetes Deployment

For more control, deploy to GKE:

```bash
cd infra/k8s

# Create cluster
gcloud container clusters create orbit-cluster \
  --region us-central1 \
  --num-nodes 3

# Apply manifests
kubectl apply -k .

# Check status
kubectl get pods -n orbit
```

## Environment Variables

### API Service

| Variable           | Description                  | Required |
| ------------------ | ---------------------------- | -------- |
| `DATABASE_URL`     | PostgreSQL connection string | Yes      |
| `REDIS_URL`        | Redis connection string      | Yes      |
| `JWT_SECRET`       | Secret for JWT signing       | Yes      |
| `KEYCLOAK_URL`     | Keycloak server URL          | Yes      |
| `ORCHESTRATOR_URL` | Orchestrator service URL     | Yes      |

### Orchestrator Service

| Variable      | Description                 | Required |
| ------------- | --------------------------- | -------- |
| `REDIS_URL`   | Redis connection string     | Yes      |
| `DOCKER_HOST` | Docker daemon URL           | Yes      |
| `AG_IMAGE`    | Antigravity container image | Yes      |

### Frontend

| Variable            | Description  | Required |
| ------------------- | ------------ | -------- |
| `VITE_API_URL`      | API base URL | Yes      |
| `VITE_KEYCLOAK_URL` | Keycloak URL | Yes      |

## Monitoring

### Health Checks

- **Liveness:** `GET /health/live`
- **Readiness:** `GET /health/ready`

### Metrics

Prometheus metrics available at `/metrics` (when enabled).

### Logging

Structured JSON logs are sent to Cloud Logging automatically.

## Scaling

### Cloud Run

```bash
# Update max instances
gcloud run services update orbit-api \
  --max-instances 10 \
  --region us-central1
```

### Kubernetes

```bash
# Scale deployment
kubectl scale deployment api --replicas=5 -n orbit

# Enable HPA
kubectl apply -f - <<EOF
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-hpa
  namespace: orbit
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
EOF
```

## Troubleshooting

### Common Issues

1. **Database connection fails:**
   - Check `DATABASE_URL` format
   - Verify Cloud SQL proxy is running
   - Check firewall rules

2. **Container fails to start:**
   - Check logs: `gcloud run logs read --service orbit-api`
   - Verify secrets are accessible

3. **WebSocket disconnects:**
   - Ensure Cloud Run session affinity is enabled
   - Check timeout settings

### Support

- GitHub Issues: https://github.com/antigravity/orbit/issues
- Documentation: https://docs.orbit.antigravity.dev
