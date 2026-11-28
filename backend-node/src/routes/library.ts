import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db';
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

// Initialize Cloudflare R2 Client
const s3Client = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  }
});

const BUCKET = process.env.R2_BUCKET_NAME || '';

// Helper to convert R2 stream to string
async function streamToString(stream: any): Promise<string> {
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf-8');
}

export default async function libraryRoutes(fastify: FastifyInstance) {
  
  // 1. GET ALL DOCUMENTS (Metadata only)
  fastify.get('/documents', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    try {
      const documents = await prisma.legalDocument.findMany({
        orderBy: { createdAt: 'desc' }
      });
      return reply.send({ documents });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch documents' });
    }
  });

  // 2. GET A SINGLE DOCUMENT (Fetches text from R2 and stitches chunks)
  fastify.get('/documents/:id', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      
      const document = await prisma.legalDocument.findUnique({
        where: { id },
        include: {
          chunks: {
            select: { r2Key: true } // We fetch the R2 keys, not the text
          }
        }
      });

      if (!document) {
        return reply.status(404).send({ error: 'Document not found' });
      }

      // Fetch all chunks from R2 and combine them
      let fullContent = "";
      for (const chunk of document.chunks) {
        const command = new GetObjectCommand({
          Bucket: BUCKET,
          Key: chunk.r2Key,
        });
        const response = await s3Client.send(command);
        const text = await streamToString(response.Body);
        fullContent += text + "\n\n";
      }

      return reply.send({ 
        document: {
          ...document,
          content: fullContent // Send the combined text so the frontend doesn't break
        } 
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch document' });
    }
  });

  // 3. CREATE A DOCUMENT (Uploads text to R2, saves metadata to Neon)
  fastify.post('/documents', { onRequest: [fastify.authenticate] }, async (request, reply) => {
    const docSchema = z.object({
      title: z.string(),
      citation: z.string().optional(),
      court: z.string().optional(),
      year: z.number().optional(),
      docType: z.enum(['CASE', 'STATUTE', 'CONSTITUTION', 'JOURNAL']).default('CASE'),
      content: z.string(),
    });

    const parsedBody = docSchema.safeParse(request.body);
    if (!parsedBody.success) {
      return reply.status(400).send({ error: parsedBody.error.issues });
    }

    const { content, ...metadata } = parsedBody.data;

    try {
      // 1. Create the LegalDocument
      const newDoc = await prisma.legalDocument.create({
        data: metadata
      });

      // 2. Chunk the text, upload to R2, and save keys to Neon
      const chunkSize = 1000;
      let chunkIndex = 0;
      
      for (let i = 0; i < content.length; i += chunkSize) {
        const chunkText = content.slice(i, i + chunkSize);
        const r2Key = `chunks/${newDoc.id}-${chunkIndex}.txt`;
        
        // Upload to Cloudflare R2
        await s3Client.send(new PutObjectCommand({
          Bucket: BUCKET,
          Key: r2Key,
          Body: chunkText,
        }));

        // Save reference to Neon
        await prisma.documentChunk.create({
          data: { 
            documentId: newDoc.id, 
            r2Key 
          }
        });

        chunkIndex++;
      }

      return reply.status(201).send({ 
        message: 'Document and chunks added successfully', 
        document: newDoc 
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to create document' });
    }
  });
}