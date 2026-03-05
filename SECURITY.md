# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability, please follow these steps:

### Do NOT

- Open a public GitHub issue
- Discuss the vulnerability publicly
- Exploit the vulnerability

### Do

1. **Email us** at security@antigravity.dev with:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Any suggested fixes (optional)

2. **Wait for acknowledgment** - We aim to respond within 48 hours

3. **Allow time for fix** - We'll work on a fix and coordinate disclosure

## Security Measures

### Authentication

- OAuth2/OIDC via Keycloak
- JWT tokens with secure httpOnly cookies
- PKCE flow for public clients

### Data Protection

- All secrets stored in GCP Secret Manager
- Database credentials never in code
- TLS encryption in transit

### Container Security

- Non-root container users
- Resource limits enforced
- Network isolation for agent containers
- Capability dropping (CAP_DROP ALL)

### API Security

- Rate limiting on all endpoints
- Input validation with Zod schemas
- CORS restrictions in production
- SQL injection prevention via Prisma

### Infrastructure

- Private VPC networking
- Cloud SQL with private IP only
- Workload Identity for GCP access
- Least-privilege IAM roles

## Security Checklist for Contributors

- [ ] No secrets in code or commits
- [ ] Input validation on all user data
- [ ] Parameterized database queries
- [ ] Proper error handling (no stack traces to users)
- [ ] Authentication checks on protected routes
- [ ] Authorization checks for resource access

## Dependencies

We regularly update dependencies to patch security vulnerabilities. Run `npm audit` to check for known issues.
