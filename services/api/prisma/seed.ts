import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@orbit.dev' },
    update: {},
    create: {
      email: 'demo@orbit.dev',
      keycloakId: 'demo-keycloak-id',
    },
  });

  console.log(`Created user: ${user.email}`);

  // Create demo instance
  const instance = await prisma.instance.upsert({
    where: { id: 'demo-instance-1' },
    update: {},
    create: {
      id: 'demo-instance-1',
      name: 'Demo Workspace',
      status: 'RUNNING',
      region: 'us-central1',
      containerId: 'demo-container-id',
      userId: user.id,
    },
  });

  console.log(`Created instance: ${instance.name}`);

  // Create demo agent
  const agent = await prisma.agent.upsert({
    where: { id: 'demo-agent-1' },
    update: {},
    create: {
      id: 'demo-agent-1',
      name: 'Feature Implementation Agent',
      prompt: 'Implement a user authentication flow with email verification',
      status: 'AWAITING_APPROVAL',
      instanceId: instance.id,
      userId: user.id,
    },
  });

  console.log(`Created agent: ${agent.name}`);

  // Create demo artifacts
  const planArtifact = await prisma.artifact.upsert({
    where: { id: 'demo-artifact-plan-1' },
    update: {},
    create: {
      id: 'demo-artifact-plan-1',
      type: 'PLAN',
      status: 'PENDING',
      agentId: agent.id,
      content: {
        title: 'User Authentication Implementation Plan',
        steps: [
          'Create User model with email and password fields',
          'Add email verification token storage',
          'Implement registration endpoint',
          'Implement login endpoint with JWT',
          'Add email verification endpoint',
          'Create password reset flow',
        ],
      },
    },
  });

  console.log(`Created artifact: ${planArtifact.type}`);

  const diffArtifact = await prisma.artifact.upsert({
    where: { id: 'demo-artifact-diff-1' },
    update: {},
    create: {
      id: 'demo-artifact-diff-1',
      type: 'DIFF',
      status: 'PENDING',
      agentId: agent.id,
      content: {
        filename: 'src/routes/auth.ts',
        additions: 45,
        deletions: 12,
        hunks: [
          {
            oldStart: 1,
            oldLines: 10,
            newStart: 1,
            newLines: 25,
            content: `+import { hash, verify } from '@node-rs/argon2';
+import { createTransport } from 'nodemailer';
+
 export async function authRoutes(fastify: FastifyInstance) {
+  fastify.post('/register', async (request, reply) => {
+    const { email, password } = request.body;
+    const hashedPassword = await hash(password);
+    // ... registration logic
+  });
+
   fastify.post('/login', async (request, reply) => {
-    // TODO: implement login
+    const { email, password } = request.body;
+    const user = await prisma.user.findUnique({ where: { email } });
+    if (!user || !await verify(user.password, password)) {
+      return reply.status(401).send({ error: 'Invalid credentials' });
+    }
+    const token = fastify.jwt.sign({ sub: user.id });
+    return { token };
   });
 }`,
          },
        ],
      },
    },
  });

  console.log(`Created artifact: ${diffArtifact.type}`);

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
