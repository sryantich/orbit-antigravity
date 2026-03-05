import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

const loginSchema = z.object({
  redirectUri: z.string().url().optional(),
});

const callbackSchema = z.object({
  code: z.string(),
  state: z.string().optional(),
});

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  // Redirect to Keycloak login
  fastify.post('/login', async (request, reply) => {
    const body = loginSchema.parse(request.body);

    const keycloakUrl = process.env.KEYCLOAK_URL ?? 'http://localhost:8080';
    const realm = process.env.KEYCLOAK_REALM ?? 'orbit';
    const clientId = process.env.KEYCLOAK_CLIENT_ID ?? 'orbit-web';
    const redirectUri =
      body.redirectUri ?? `${request.protocol}://${request.hostname}/api/auth/callback`;

    const authUrl = new URL(`${keycloakUrl}/realms/${realm}/protocol/openid-connect/auth`);
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid profile email');

    return reply.redirect(authUrl.toString());
  });

  // OAuth callback
  fastify.get('/callback', async (request, reply) => {
    const query = callbackSchema.parse(request.query);

    const keycloakUrl = process.env.KEYCLOAK_URL ?? 'http://localhost:8080';
    const realm = process.env.KEYCLOAK_REALM ?? 'orbit';
    const clientId = process.env.KEYCLOAK_CLIENT_ID ?? 'orbit-web';
    const clientSecret = process.env.KEYCLOAK_CLIENT_SECRET;
    const redirectUri = `${request.protocol}://${request.hostname}/api/auth/callback`;

    // Exchange code for tokens
    const tokenUrl = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/token`;
    const tokenResponse = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId,
        client_secret: clientSecret ?? '',
        code: query.code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      fastify.log.error('Token exchange failed');
      return reply.status(401).send({ error: 'Authentication failed' });
    }

    const tokens = (await tokenResponse.json()) as { access_token: string; id_token: string };

    // Get user info
    const userInfoUrl = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/userinfo`;
    const userInfoResponse = await fetch(userInfoUrl, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userInfoResponse.ok) {
      return reply.status(401).send({ error: 'Failed to get user info' });
    }

    const userInfo = (await userInfoResponse.json()) as { sub: string; email: string };

    // Upsert user in database
    const user = await fastify.prisma.user.upsert({
      where: { keycloakId: userInfo.sub },
      update: { email: userInfo.email },
      create: {
        keycloakId: userInfo.sub,
        email: userInfo.email,
      },
    });

    // Create our own JWT
    const token = fastify.jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      { expiresIn: '7d' }
    );

    // Set cookie and redirect to app
    reply.setCookie('orbit_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return reply.redirect('/');
  });

  // Logout
  fastify.post('/logout', async (request, reply) => {
    reply.clearCookie('orbit_token', { path: '/' });
    return { success: true };
  });

  // Get current user
  fastify.get('/me', async (request, reply) => {
    try {
      const token = request.cookies.orbit_token;
      if (!token) {
        return reply.status(401).send({ error: 'Not authenticated' });
      }

      const decoded = fastify.jwt.verify<{ userId: string; email: string }>(token);
      const user = await fastify.prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user) {
        return reply.status(401).send({ error: 'User not found' });
      }

      return { user: { id: user.id, email: user.email } };
    } catch {
      return reply.status(401).send({ error: 'Invalid token' });
    }
  });
};
