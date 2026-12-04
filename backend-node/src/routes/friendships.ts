import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db';

export default async function friendshipRoutes(fastify: FastifyInstance) {
  // GET friends, incoming + outgoing requests
  fastify.get('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    try {
      const [accepted, incoming, outgoing] = await Promise.all([
        prisma.friendship.findMany({
          where: { status: 'ACCEPTED', OR: [{ requesterId: userId }, { addresseeId: userId }] },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.friendship.findMany({
          where: { status: 'PENDING', addresseeId: userId },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.friendship.findMany({
          where: { status: 'PENDING', requesterId: userId },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      const userIds = new Set<string>();
      [...accepted, ...incoming, ...outgoing].forEach((f) => {
        userIds.add(f.requesterId);
        userIds.add(f.addresseeId);
      });
      userIds.delete(userId);

      const users = await prisma.user.findMany({
        where: { id: { in: [...userIds] } },
        select: { id: true, name: true, email: true, institution: true, programme: true },
      });
      const userMap = new Map(users.map((u) => [u.id, u]));

      const shape = (f: any) => {
        const otherId = f.requesterId === userId ? f.addresseeId : f.requesterId;
        return { id: f.id, status: f.status, createdAt: f.createdAt, friend: userMap.get(otherId) || null };
      };

      return reply.send({
        friends: accepted.map(shape),
        incoming: incoming.map(shape),
        outgoing: outgoing.map(shape),
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch friends' });
    }
  });

  // Send a friend request by email
  fastify.post('/request', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const schema = z.object({ email: z.string().email() });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: 'A valid email is required' });
    try {
      const target = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
      if (!target) return reply.status(404).send({ error: 'No user found with that email' });
      if (target.id === userId) return reply.status(400).send({ error: 'You cannot add yourself' });
      const existing = await prisma.friendship.findFirst({
        where: {
          OR: [
            { requesterId: userId, addresseeId: target.id },
            { requesterId: target.id, addresseeId: userId },
          ],
        },
      });
      if (existing) return reply.status(400).send({ error: 'A friend request already exists' });
      const friendship = await prisma.friendship.create({
        data: { requesterId: userId, addresseeId: target.id },
      });
      return reply.status(201).send({ friendship, friend: { id: target.id, name: target.name, email: target.email } });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to send request' });
    }
  });

  // Accept a friend request
  fastify.post('/:id/accept', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const { id } = request.params as { id: string };
    try {
      const friendship = await prisma.friendship.findUnique({ where: { id } });
      if (!friendship) return reply.status(404).send({ error: 'Friend request not found' });
      if (friendship.addresseeId !== userId) return reply.status(403).send({ error: 'Not your request to accept' });
      const updated = await prisma.friendship.update({ where: { id }, data: { status: 'ACCEPTED' } });
      return reply.send({ friendship: updated });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to accept request' });
    }
  });

  // Reject / remove a friend request or friendship
  fastify.post('/:id/reject', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const { id } = request.params as { id: string };
    try {
      const friendship = await prisma.friendship.findUnique({ where: { id } });
      if (!friendship) return reply.status(404).send({ error: 'Not found' });
      if (friendship.addresseeId !== userId && friendship.requesterId !== userId) {
        return reply.status(403).send({ error: 'Not yours to remove' });
      }
      await prisma.friendship.delete({ where: { id } });
      return reply.send({ ok: true });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to remove' });
    }
  });
}
