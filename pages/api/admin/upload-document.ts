import type { NextApiRequest, NextApiResponse } from 'next'
import { chunkText, generateEmbedding } from '@/utils/rag/embeddings'
import { storeDocument } from '@/utils/rag/retrieval'
import type { Document } from '@/utils/rag/documents'

interface UploadResponse {
  success: boolean
  message: string
  documentId?: string
  chunksCreated?: number
  error?: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<UploadResponse>
) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Only POST requests allowed',
    })
  }

  try {
    // Check Bearer token auth
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Missing or invalid authorization header',
      })
    }

    const token = authHeader.replace('Bearer ', '')
    if (token !== process.env.ADMIN_SECRET) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Invalid token',
      })
    }

    // Extract request body
    const { url, title, source, category, content } = req.body

    if (!url && !content) {
      return res.status(400).json({
        success: false,
        message: 'Either url or content is required',
      })
    }

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Category is required',
      })
    }

    // Generate unique document ID early so we can use it for pasted content URLs
    const documentId = `admin-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    let documentContent = content
    let documentTitle = title
    let documentUrl = url
    let documentSource = source

    // If URL provided, fetch content
    if (url && !content) {
      try {
        const response = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Referer': 'https://www.moneyhelper.org.uk/',
          },
        })
        if (!response.ok) {
          throw new Error(`Failed to fetch URL: ${response.statusText}`)
        }
        const html = await response.text()
        documentContent = extractTextFromHtml(html)
        
        // Auto-extract title from URL if not provided
        if (!title) {
          documentTitle = url.split('/').pop()?.replace(/-/g, ' ') || 'Untitled Document'
        }
        documentSource = 'MoneyHelper'
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: `Failed to fetch URL: ${error instanceof Error ? error.message : 'Unknown error'}`,
        })
      }
    } else if (content && !url) {
      // For pasted content, use title or category as source
      documentSource = documentTitle || category.replace(/-/g, ' ')
      // Generate a knowledge-base URL for pasted content
      documentUrl = `/knowledge-base/${documentId}`
    }

    if (!documentContent || documentContent.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Document content is empty',
      })
    }

    // Create document object
    const document: Document = {
      id: documentId,
      title: documentTitle || 'Untitled',
      source: documentSource || 'Knowledge Base',
      content: documentContent,
      url: documentUrl || '',
      category,
      dateIngested: new Date().toISOString(),
    }

    console.log(`📝 Uploading document: ${document.title}`)

    // Chunk and store
    let totalChunks = 0
    const chunks = chunkText(documentContent)

    for (const chunk of chunks) {
      await storeDocument(
        chunk,
        {
          id: documentId,
          title: document.title,
          source: document.source,
          url: document.url,
          category: document.category,
        },
        generateEmbedding
      )
      totalChunks++
    }

    console.log(`✅ Successfully uploaded document with ${totalChunks} chunks`)

    return res.status(200).json({
      success: true,
      message: `Document uploaded successfully`,
      documentId,
      chunksCreated: totalChunks,
    })
  } catch (error) {
    console.error('Upload failed:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to upload document',
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
}

/**
 * Simple HTML text extraction (removes tags)
 */
function extractTextFromHtml(html: string): string {
  // Remove script and style tags
  let text = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  text = text.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')

  // Remove HTML tags
  text = text.replace(/<[^>]+>/g, ' ')

  // Decode HTML entities
  text = text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

  // Remove extra whitespace
  text = text.replace(/\s+/g, ' ').trim()

  return text
}
