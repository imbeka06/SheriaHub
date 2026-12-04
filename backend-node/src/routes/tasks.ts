import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db';

export default async function taskRoutes(fastify: FastifyInstance) {
  // GET tasks for the logged-in user
  fastify.get('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    try {
      const tasks = await prisma.studyTask.findMany({
        where: { userId },
        orderBy: [{ done: 'asc' }, { createdAt: 'desc' }],
      });
      return reply.send({ tasks });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch tasks' });
    }
  });

  // CREATE a task
  fastify.post('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const schema = z.object({ title: z.string().min(1), dueDate: z.string().optional() });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.issues });
    try {
      const task = await prisma.studyTask.create({
        data: { title: parsed.data.title, dueDate: parsed.data.dueDate, userId },
      });
      return reply.status(201).send({ task });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to create task' });
    }
  });

  // UPDATE a task (toggle done / edit title)
  fastify.put('/:id', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const { id } = request.params as { id: string };
    const schema = z.object({ title: z.string().min(1).optional(), done: z.boolean().optional(), dueDate: z.string().optional() });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.issues });
    try {
      const existing = await prisma.studyTask.findUnique({ where: { id } });
      if (!existing || existing.userId !== userId) return reply.status(404).send({ error: 'Task not found' });
      const task = await prisma.studyTask.update({ where: { id }, data: parsed.data });
      return reply.send({ task });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to update task' });
    }
  });

  // DELETE a task
  fastify.delete('/:id', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const { id } = request.params as { id: string };
    try {
      const existing = await prisma.studyTask.findUnique({ where: { id } });
      if (!existing || existing.userId !== userId) return reply.status(404).send({ error: 'Task not found' });
      await prisma.studyTask.delete({ where: { id } });
      return reply.send({ ok: true });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to delete task' });
    }
  });
}
