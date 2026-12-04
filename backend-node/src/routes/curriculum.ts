import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import PDFDocument from 'pdfkit';
import { prisma } from '../db';

async function requireAdmin(request: any, reply: any) {
  const user = request.user as { role: string };
  if (user.role !== 'ADMIN') {
    reply.status(403).send({ error: 'Admin access required' });
  }
}

export default async function curriculumRoutes(fastify: FastifyInstance) {
  // ---- Read endpoints (any authenticated user) ----

  // GET all academic years (with units + note counts)
  fastify.get('/years', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    try {
      const years = await prisma.academicYear.findMany({
        orderBy: { order: 'asc' },
        include: {
          units: {
            orderBy: { name: 'asc' },
            include: { _count: { select: { notes: true } } },
          },
        },
      });
      return reply.send({ years });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch years' });
    }
  });

  // GET notes for a specific unit
  fastify.get('/units/:unitId/notes', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const { unitId } = request.params as { unitId: string };
    try {
      const notes = await prisma.studyNote.findMany({
        where: { unitId },
        orderBy: { createdAt: 'desc' },
        select: { id: true, title: true, createdAt: true, updatedAt: true, unitId: true },
      });
      return reply.send({ notes });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch notes' });
    }
  });

  // GET all notes (for sharing dropdowns and search)
  fastify.get('/notes', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    try {
      const notes = await prisma.studyNote.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          unitId: true,
          unit: { select: { name: true, year: { select: { name: true } } } },
        },
      });
      return reply.send({ notes });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch notes' });
    }
  });

  // GET a single note (full content)
  fastify.get('/notes/:noteId', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const { noteId } = request.params as { noteId: string };
    try {
      const note = await prisma.studyNote.findUnique({
        where: { id: noteId },
        include: { unit: { include: { year: true } } },
      });
      if (!note) return reply.status(404).send({ error: 'Note not found' });
      return reply.send({ note });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch note' });
    }
  });

  // GET a note as a downloadable PDF
  fastify.get('/notes/:noteId/pdf', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const { noteId } = request.params as { noteId: string };
    try {
      const note = await prisma.studyNote.findUnique({
        where: { id: noteId },
        include: { unit: { include: { year: true } } },
      });
      if (!note) return reply.status(404).send({ error: 'Note not found' });

      const doc = new PDFDocument({ margin: 60, size: 'A4' });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      const done = new Promise<Buffer>((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));

      doc.fontSize(10).fillColor('#59636e').text(`${note.unit.year.name} · ${note.unit.name}${note.unit.code ? ' · ' + note.unit.code : ''}`, { align: 'center' });
      doc.moveDown(0.4);
      doc.fontSize(22).fillColor('#25292e').text(note.title, { align: 'center' });
      doc.moveDown(1);
      doc.fontSize(12).fillColor('#25292e').text(note.content, { lineGap: 5, align: 'left' });
      doc.end();

      const pdf = await done;
      reply.header('Content-Type', 'application/pdf');
      reply.header('Content-Disposition', `attachment; filename="${note.title.replace(/[^a-z0-9]+/gi, '_')}.pdf"`);
      return reply.send(pdf);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to generate PDF' });
    }
  });

  // ---- Write endpoints (admin only) ----

  fastify.post('/years', { onRequest: [fastify.authenticate, requireAdmin] }, async (request, reply) => {
    const schema = z.object({ name: z.string().min(1), order: z.number().int().optional() });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.issues });
    try {
      const year = await prisma.academicYear.create({ data: { name: parsed.data.name, order: parsed.data.order ?? 0 } });
      return reply.status(201).send({ year });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to create year' });
    }
  });

  fastify.post('/units', { onRequest: [fastify.authenticate, requireAdmin] }, async (request, reply) => {
    const schema = z.object({ name: z.string().min(1), code: z.string().optional(), yearId: z.string().min(1) });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.issues });
    try {
      const unit = await prisma.studyUnit.create({
        data: { name: parsed.data.name, code: parsed.data.code, yearId: parsed.data.yearId },
      });
      return reply.status(201).send({ unit });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to create unit' });
    }
  });

  fastify.post('/notes', { onRequest: [fastify.authenticate, requireAdmin] }, async (request, reply) => {
    const schema = z.object({ title: z.string().min(1), content: z.string().min(1), unitId: z.string().min(1) });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: parsed.error.issues });
    try {
      const note = await prisma.studyNote.create({
        data: { title: parsed.data.title, content: parsed.data.content, unitId: parsed.data.unitId },
      });
      return reply.status(201).send({ note });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to create note' });
    }
  });
}
