import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db';

export default async function flashcardRoutes(fastify: FastifyInstance) {
  // GET all flashcards for the logged-in user
  fastify.get('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string };
    try {
      const flashcards = await prisma.flashcard.findMany({
        where: { userId: userPayload.id },
        orderBy: { createdAt: 'desc' }
      });
      return reply.send({ flashcards });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch flashcards' });
    }
  });

  // CREATE a new flashcard
  fastify.post('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string };
    const schema = z.object({
      question: z.string().min(1),
      answer: z.string().min(1),
      nextReviewDate: z.string().optional(),
    });

    const parsedBody = schema.safeParse(request.body);
    if (!parsedBody.success) return reply.status(400).send({ error: parsedBody.error.issues });

    try {
      const flashcard = await prisma.flashcard.create({
        data: {
          question: parsedBody.data.question,
          answer: parsedBody.data.answer,
          nextReviewDate: parsedBody.data.nextReviewDate ? new Date(parsedBody.data.nextReviewDate) : new Date(),
          userId: userPayload.id,
        }
      });
      return reply.status(201).send({ flashcard });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to create flashcard' });
    }
  });
}
