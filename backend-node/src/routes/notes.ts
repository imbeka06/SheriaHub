import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db';

export default async function noteRoutes(fastify: FastifyInstance) {
  // GET notes for a specific document (private to the logged-in user)
  fastify.get('/:documentId', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string };
    const { documentId } = request.params as { documentId: string };
    try {
      const notes = await prisma.caseNote.findMany({
        where: { documentId, userId: userPayload.id },
        orderBy: { createdAt: 'desc' }
      });
      return reply.send({ notes });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch notes' });
    }
  });

  // POST a new note for a document
  fastify.post('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string };
    const schema = z.object({
      documentId: z.string().min(1),
      content: z.string().min(1),
    });

    const parsedBody = schema.safeParse(request.body);
    if (!parsedBody.success) return reply.status(400).send({ error: parsedBody.error.issues });

    try {
      const note = await prisma.caseNote.create({
        data: {
          documentId: parsedBody.data.documentId,
          content: parsedBody.data.content,
          userId: userPayload.id,
        }
      });
      return reply.status(201).send({ note });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to save note' });
    }
  });
}
