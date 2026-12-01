import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db';

export default async function circleRoutes(fastify: FastifyInstance) {
  // GET all circles owned by the logged-in user
  fastify.get('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string };
    try {
      const circles = await prisma.studyCircle.findMany({
        where: { ownerId: userPayload.id },
        orderBy: { createdAt: 'desc' }
      });
      return reply.send({ circles });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch circles' });
    }
  });

  // CREATE a new study circle
  fastify.post('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string };
    const schema = z.object({
      name: z.string().min(1),
      description: z.string().optional(),
    });

    const parsedBody = schema.safeParse(request.body);
    if (!parsedBody.success) return reply.status(400).send({ error: parsedBody.error.issues });

    try {
      const circle = await prisma.studyCircle.create({
        data: {
          name: parsedBody.data.name,
          description: parsedBody.data.description,
          ownerId: userPayload.id,
        }
      });
      return reply.status(201).send({ circle });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to create circle' });
    }
  });
}
