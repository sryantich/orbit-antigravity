import { FastifyRequest, FastifyReply } from 'fastify';

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  try {
    const token = request.cookies.orbit_token;

    if (!token) {
      // Also check Authorization header
      const authHeader = request.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        const bearerToken = authHeader.slice(7);
        const decoded = request.server.jwt.verify<{ userId: string; email: string }>(bearerToken);
        (request as any).userId = decoded.userId;
        (request as any).email = decoded.email;
        return;
      }

      return reply.status(401).send({ error: 'Authentication required' });
    }

    const decoded = request.server.jwt.verify<{ userId: string; email: string }>(token);
    (request as any).userId = decoded.userId;
    (request as any).email = decoded.email;
  } catch {
    return reply.status(401).send({ error: 'Invalid or expired token' });
  }
}
