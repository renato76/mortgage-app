import type { NextApiRequest, NextApiResponse } from 'next'
import { allDocuments } from '@/utils/rag/documents'
import { chunkText, generateEmbedding } from '@/utils/rag/embeddings'
import { storeDocument, deleteAllDocuments, getDocumentCount } from '@/utils/rag/retrieval'

interface IngestResponse {
  success: boolean
  message: string
  documentsProcessed?: number
  chunksCreated?: number
  error?: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<IngestResponse>
) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Only POST requests allowed',
    })
  }

  try {
    // Check for auth (simple check - in production, use proper auth)
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Missing or invalid authorization header',
      })
    }

    const { reset } = req.query

    // Optional: reset all documents first
    if (reset === 'true') {
      console.log('Resetting documents...')
      await deleteAllDocuments()
    }

    console.log('Starting document ingestion...')

    let totalChunks = 0
    const startTime = Date.now()

    // Process each document
    for (const document of allDocuments) {
      console.log(`Processing document: ${document.title}`)

      // Split document into chunks
      const chunks = chunkText(document.content, 500, 50)
      console.log(`Created ${chunks.length} chunks for ${document.title}`)

      // Store each chunk with embeddings
      for (const chunk of chunks) {
        try {
          await storeDocument(
            chunk,
            {
              id: document.id,
              source: document.source,
              title: document.title,
              pageNumber: document.pageNumber,
              url: document.url,
              category: document.category,
            },
            generateEmbedding
          )
          totalChunks++
        } catch (error) {
          console.error(`Error storing chunk from ${document.title}:`, error)
          // Continue with next chunk on error
        }
      }
    }

    const duration = Date.now() - startTime
    console.log(`Ingestion complete: ${totalChunks} chunks stored in ${duration}ms`)

    // Verify storage
    const count = await getDocumentCount()
    console.log(`Total documents in database: ${count}`)

    return res.status(200).json({
      success: true,
      message: `Successfully ingested ${allDocuments.length} documents`,
      documentsProcessed: allDocuments.length,
      chunksCreated: totalChunks,
    })
  } catch (error) {
    console.error('Ingestion error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to ingest documents',
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
}
