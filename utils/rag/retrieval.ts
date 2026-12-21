/**
 * Supabase vector storage and retrieval
 */

import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@supabase/supabase-js'
import type { generateEmbedding } from './embeddings'

export type GenerateEmbeddingType = typeof generateEmbedding

export interface RetrievedDocument {
  id: string
  content: string
  source: string
  title: string
  url?: string
  pageNumber?: number
  category?: string
  similarity: number
}

export interface RAGMetadata {
  query: string
  embeddingModel: string
  similarityThreshold: number
  topK: number
  retrievalTimeMs: number
  documentsRetrieved: number
  results: RetrievedDocument[]
}

let supabaseClient: SupabaseClient | null = null
let supabaseServiceClient: SupabaseClient | null = null

// Initialize Supabase client (for public read access)
export function getSupabaseClient(): SupabaseClient {
  if (supabaseClient) {
    return supabaseClient
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error('Missing Supabase credentials in environment variables')
  }

  supabaseClient = createClient(url, key)
  return supabaseClient
}

// Initialize Supabase service client (for privileged server-side operations)
export function getSupabaseServiceClient(): SupabaseClient {
  if (supabaseServiceClient) {
    return supabaseServiceClient
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error('Missing Supabase service role credentials in environment variables')
  }

  supabaseServiceClient = createClient(url, key)
  return supabaseServiceClient
}

/**
 * Store document chunk in Supabase with embedding
 */
export async function storeDocument(
  chunk: string,
  metadata: {
    source: string
    title: string
    id: string
    pageNumber?: number
    url?: string
    category?: string
  },
  embedFunction: GenerateEmbeddingType
): Promise<void> {
  try {
    const supabase = getSupabaseServiceClient()

    // Generate embedding
    const embedding = await embedFunction(chunk)

    // Store in database
    const { error } = await supabase.from('documents').insert({
      content: chunk,
      embedding: embedding,
      source: metadata.source,
      title: metadata.title,
      document_id: metadata.id,
      page_number: metadata.pageNumber,
      url: metadata.url,
      category: metadata.category,
    })

    if (error) {
      throw new Error(`Failed to store document: ${error.message}`)
    }
  } catch (error) {
    console.error('Error storing document:', error)
    throw error
  }
}

/**
 * Retrieve relevant documents using semantic search
 */
export async function retrieveDocuments(
  query: string,
  options: {
    topK?: number
    similarityThreshold?: number
  },
  embedFunction: GenerateEmbeddingType
): Promise<RAGMetadata> {
  const startTime = Date.now()
  const topK = options?.topK ?? 3
  const similarityThreshold = options?.similarityThreshold ?? 0.6

  try {
    const supabase = getSupabaseClient()

    // Generate embedding for query
    const queryEmbedding = await embedFunction(query)

    // Search in Supabase using pgvector similarity
    const { data: results, error } = await supabase.rpc('match_documents', {
      query_embedding: queryEmbedding,
      match_threshold: similarityThreshold,
      match_count: topK,
    })

    if (error) {
      console.error('Retrieval RPC error:', error)
      throw new Error(`Failed to retrieve documents: ${error.message}`)
    }

    const retrievalTime = Date.now() - startTime

    // Format results
    const documents: RetrievedDocument[] = (results || []).map(
      (result: Record<string, any>) => ({
        id: result.id,
        content: result.content,
        source: result.source,
        title: result.title,
        url: result.url,
        pageNumber: result.page_number,
        category: result.category,
        similarity: result.similarity,
      })
    )

    return {
      query,
      embeddingModel: 'text-embedding-3-small',
      similarityThreshold,
      topK,
      retrievalTimeMs: retrievalTime,
      documentsRetrieved: documents.length,
      results: documents,
    }
  } catch (error) {
    console.error('RAG retrieval failed:', error)
    throw error
  }
}

/**
 * Delete all documents (for cleanup/reset)
 */
export async function deleteAllDocuments(): Promise<void> {
  try {
    const supabase = getSupabaseServiceClient()

    // Delete all documents by filtering on a timestamp that matches everything
    const { error } = await supabase
      .from('documents')
      .delete()
      .gte('created_at', '1900-01-01')

    if (error) {
      throw new Error(`Failed to delete documents: ${error.message}`)
    }
  } catch (error) {
    console.error('Error deleting documents:', error)
    throw error
  }
}

/**
 * Get document count
 */
export async function getDocumentCount(): Promise<number> {
  try {
    const supabase = getSupabaseServiceClient()

    const { count, error } = await supabase
      .from('documents')
      .select('*', { count: 'exact', head: true })

    if (error) {
      throw new Error(`Failed to get document count: ${error.message}`)
    }

    return count || 0
  } catch (error) {
    console.error('Error getting document count:', error)
    throw error
  }
}
