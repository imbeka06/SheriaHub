import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db';

export default async function projectRoutes(fastify: FastifyInstance) {
  // GET ALL PROJECTS FOR THE LOGGED-IN USER
  fastify.get('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string };
    try {
      const projects = await prisma.researchProject.findMany({
        where: { userId: userPayload.id },
        orderBy: { createdAt: 'desc' }
      });
      return reply.send({ projects });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch projects' });
    }
  });

  // CREATE A NEW PROJECT
  fastify.post('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userPayload = request.user as { id: string };
    const schema = z.object({
      title: z.string().min(3),
      description: z.string().optional(),
    });

    const parsedBody = schema.safeParse(request.body);
    if (!parsedBody.success) {
      return reply.status(400).send({ error: parsedBody.error.issues });
    }

    try {
      const project = await prisma.researchProject.create({
        data: {
          title: parsedBody.data.title,
          description: parsedBody.data.description,
          userId: userPayload.id,
        }
      });
      return reply.status(201).send({ project });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to create project' });
    }
  });

  // UPDATE a project
  fastify.put('/:id', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const { id } = request.params as { id: string };
    const schema = z.object({
      title: z.string().min(3).optional(),
      description: z.string().optional(),
      status: z.string().optional(),
    });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.issues });
    try {
      const existing = await prisma.researchProject.findUnique({ where: { id } });
      if (!existing || existing.userId !== userId) return reply.status(404).send({ error: 'Project not found' });
      const project = await prisma.researchProject.update({ where: { id }, data: parsed.data });
      return reply.send({ project });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to update project' });
    }
  });

  // DELETE a project
  fastify.delete('/:id', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const { id } = request.params as { id: string };
    try {
      const existing = await prisma.researchProject.findUnique({ where: { id } });
      if (!existing || existing.userId !== userId) return reply.status(404).send({ error: 'Project not found' });
      await prisma.researchProject.delete({ where: { id } });
      return reply.send({ ok: true });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to delete project' });
    }
  });
}