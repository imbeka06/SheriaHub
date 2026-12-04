import { FastifyInstance } from 'fastify';
import { prisma } from '../db';

export default async function adminRoutes(fastify: FastifyInstance) {
  // GET all users (admin only)
  fastify.get('/users', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string; role: string };
    if (userPayload.role !== 'ADMIN') {
      return reply.status(403).send({ error: 'Admin access required' });
    }
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true, name: true, email: true, role: true, createdAt: true,
          institution: true, programme: true, yearOfStudy: true,
        },
        orderBy: { createdAt: 'desc' },
      });
      return reply.send({ users });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch users' });
    }
  });

  // GET admin dashboard stats
  fastify.get('/stats', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string; role: string };
    if (userPayload.role !== 'ADMIN') {
      return reply.status(403).send({ error: 'Admin access required' });
    }
    try {
      const [totalUsers, students, admins, documents] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: 'STUDENT' } }),
        prisma.user.count({ where: { role: 'ADMIN' } }),
        prisma.legalDocument.count(),
      ]);
      return reply.send({ stats: { totalUsers, students, admins, documents } });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch stats' });
    }
  });
}
