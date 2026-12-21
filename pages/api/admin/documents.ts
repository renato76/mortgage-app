import type { NextApiRequest, NextApiResponse } from 'next'
import { getSupabaseServiceClient } from '@/utils/rag/retrieval'

interface AdminDocumentsResponse {
  success: boolean
  message: string
  documents?: Array<{
    id: string
    title: string
    source: string
    category: string
    url: string
    dateIngested: string
    chunkCount?: number
  }>
  error?: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AdminDocumentsResponse>
) {
  // Check Bearer token auth for all methods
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

  if (req.method === 'GET') {
    return handleGet(res)
  } else if (req.method === 'DELETE') {
    return handleDelete(req, res)
  } else {
    return res.status(405).json({
      success: false,
      message: 'Only GET and DELETE requests allowed',
    })
  }
}

async function handleGet(res: NextApiResponse<AdminDocumentsResponse>) {
  try {
    const supabase = getSupabaseServiceClient()

    // Get all documents
    const { data, error } = await supabase
      .from('documents')
      .select('id, title, source, category, url, created_at, document_id')
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch documents: ${error.message}`)
    }

    // Deduplicate by document_id - keep only the first chunk of each document
    interface DocumentRow {
      id: string
      title: string
      source: string
      category: string
      url: string
      created_at: string
      document_id: string
    }
    
    const docMap = new Map<string, DocumentRow>()
    data?.forEach((doc: DocumentRow) => {
      if (!docMap.has(doc.document_id)) {
        docMap.set(doc.document_id, doc)
      }
    })

    const uniqueDocs = Array.from(docMap.values())

    // Count chunks per document
    const docsWithChunks = await Promise.all(
      uniqueDocs.map(async (doc: DocumentRow) => {
        const { count } = await supabase
          .from('documents')
          .select('*', { count: 'exact', head: true })
          .eq('document_id', doc.document_id)

        return {
          id: doc.id,
          title: doc.title,
          source: doc.source,
          category: doc.category,
          url: doc.url,
          dateIngested: doc.created_at,
          chunkCount: count || 0,
        }
      })
    )

    return res.status(200).json({
      success: true,
      message: 'Documents retrieved successfully',
      documents: docsWithChunks,
    })
  } catch (error) {
    console.error('Get documents failed:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve documents',
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
}

async function handleDelete(
  req: NextApiRequest,
  res: NextApiResponse<AdminDocumentsResponse>
) {
  try {
    const { id } = req.query

    if (!id || typeof id !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Document ID is required',
      })
    }

    const supabase = getSupabaseServiceClient()

    // First, get the document to find its document_id
    const { data: docData } = await supabase
      .from('documents')
      .select('document_id')
      .eq('id', id)
      .single()

    if (!docData) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      })
    }

    // Delete all chunks with this document_id
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('document_id', docData.document_id)

    if (error) {
      throw new Error(`Failed to delete document: ${error.message}`)
    }

    console.log(`🗑️ Deleted document and all chunks: ${docData.document_id}`)

    return res.status(200).json({
      success: true,
      message: `Document ${docData.document_id} and all its chunks deleted successfully`,
    })
  } catch (error) {
    console.error('Delete document failed:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to delete document',
      error: error instanceof Error ? error.message : 'Unknown error',
    })
  }
}
