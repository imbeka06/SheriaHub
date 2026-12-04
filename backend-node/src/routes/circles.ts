import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db';

export default async function circleRoutes(fastify: FastifyInstance) {
  // GET circles I own or belong to, with members + shared note counts
  fastify.get('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    try {
      const circles = await prisma.studyCircle.findMany({
        where: {
          OR: [{ ownerId: userId }, { members: { some: { userId } } }],
        },
        orderBy: { createdAt: 'desc' },
        include: {
          members: true,
          _count: { select: { sharedNotes: true } },
        },
      });
      return reply.send({ circles });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch circles' });
    }
  });

  // CREATE a circle (auto-adds the owner as a member)
  fastify.post('/', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const schema = z.object({ name: z.string().min(1), description: z.string().optional() });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.issues });
    try {
      const circle = await prisma.studyCircle.create({
        data: {
          name: parsed.data.name,
          description: parsed.data.description,
          ownerId: userId,
          members: { create: { userId, role: 'OWNER' } },
        },
        include: { members: true },
      });
      return reply.status(201).send({ circle });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to create circle' });
    }
  });

  // GET members of a circle (with user details)
  fastify.get('/:id/members', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      const members = await prisma.circleMember.findMany({ where: { circleId: id }, orderBy: { createdAt: 'asc' } });
      const userIds = members.map((m) => m.userId);
      const users = await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, name: true, email: true },
      });
      const userMap = new Map(users.map((u) => [u.id, u]));
      return reply.send({ members: members.map((m) => ({ ...m, user: userMap.get(m.userId) || null })) });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch members' });
    }
  });

  // ADD a member to a circle
  fastify.post('/:id/members', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const schema = z.object({ userId: z.string().min(1) });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.issues });
    try {
      const member = await prisma.circleMember.upsert({
        where: { circleId_userId: { circleId: id, userId: parsed.data.userId } },
        update: {},
        create: { circleId: id, userId: parsed.data.userId, role: 'MEMBER' },
      });
      return reply.status(201).send({ member });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to add member' });
    }
  });

  // GET shared notes for a circle (with note + author details)
  fastify.get('/:id/notes', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      const shared = await prisma.sharedNote.findMany({ where: { circleId: id }, orderBy: { createdAt: 'desc' } });
      const noteIds = [...new Set(shared.map((s) => s.noteId))];
      const notes = await prisma.studyNote.findMany({
        where: { id: { in: noteIds } },
        select: { id: true, title: true, unitId: true },
      });
      const noteMap = new Map(notes.map((n) => [n.id, n]));
      const authorIds = [...new Set(shared.map((s) => s.sharedBy))];
      const authors = await prisma.user.findMany({
        where: { id: { in: authorIds } },
        select: { id: true, name: true },
      });
      const authorMap = new Map(authors.map((u) => [u.id, u]));
      return reply.send({
        sharedNotes: shared.map((s) => ({
          ...s,
          note: noteMap.get(s.noteId) || null,
          author: authorMap.get(s.sharedBy) || null,
        })),
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch shared notes' });
    }
  });

  // SHARE a note into a circle
  fastify.post('/:id/notes', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const userId = (request.user as { id: string }).id;
    const { id } = request.params as { id: string };
    const schema = z.object({ noteId: z.string().min(1) });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.issues });
    try {
      const sharedNote = await prisma.sharedNote.create({
        data: { circleId: id, noteId: parsed.data.noteId, sharedBy: userId },
      });
      return reply.status(201).send({ sharedNote });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to share note' });
    }
  });
}
