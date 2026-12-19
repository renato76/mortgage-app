/**
 * API route for RAG-augmented answer generation
 * POST /api/rag/augment
 * 
 * This route:
 * 1. Takes a user query
 * 2. Retrieves relevant documents via semantic search
 * 3. Augments the LLM prompt with retrieved context
 * 4. Generates answer with inline citations
 * 5. Returns answer + metadata for debug panel
 */

import type { NextApiRequest, NextApiResponse } from 'next'
import { OpenAI } from 'openai'
import { retrieveDocuments, type RAGMetadata } from '@/utils/rag/retrieval'
import { generateEmbedding } from '@/utils/rag/embeddings'

interface AugmentRequest {
  query: string
  topK?: number
  similarityThreshold?: number
}

interface AugmentResponse {
  success: boolean
  answer?: string
  citations?: Array<{
    source: string
    title: string
    url?: string
    pageNumber?: number
    similarity: number
  }>
  ragMetadata?: RAGMetadata
  error?: string
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AugmentResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Only POST requests allowed',
    })
  }

  try {
    const { query, topK = 3, similarityThreshold = 0.6 } = req.body as AugmentRequest

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query is required',
      })
    }

    // Retrieve relevant documents
    const ragMetadata = await retrieveDocuments(
      query,
      {
        topK,
        similarityThreshold,
      },
      generateEmbedding
    )

    // Build context from retrieved documents
    let context = ''
    const citations: AugmentResponse['citations'] = []

    if (ragMetadata.results.length > 0) {
      context =
        'Based on the following mortgage guidance documents:\n\n' +
        ragMetadata.results
          .map(
            (doc: any, idx: number) =>
              `[${idx + 1}] "${doc.title}" (${doc.source}${doc.pageNumber ? `, page ${doc.pageNumber}` : ''})\n${doc.content}`
          )
          .join('\n\n---\n\n')

      // Extract unique sources for citations
      ragMetadata.results.forEach((doc: any) => {
        if (!citations.find((c) => c.title === doc.title)) {
          citations.push({
            source: doc.source,
            title: doc.title,
            url: doc.url,
            pageNumber: doc.pageNumber,
            similarity: doc.similarity,
          })
        }
      })
    } else {
      context =
        'No relevant mortgage guidance documents found. Answer based on general knowledge.'
    }

    // Generate answer with citations using LLM
    const systemPrompt = `You are a helpful mortgage assistant. Answer questions about UK mortgages accurately and helpfully.

When answering questions, cite your sources by including the source document name and page number in square brackets.
For example: "Yes, you can get a mortgage as a self-employed person [Self-Employed Mortgage Guidance, page 3]."

Always be specific about which guidance document your answer comes from.
If you don't have information from the provided documents, say so explicitly.

${context ? `Context from mortgage guidance documents:\n\n${context}` : ''}`

    const userMessage = `Question: ${query}

Please provide a helpful answer to this mortgage question. Include references to the source documents where applicable.`

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userMessage,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    })

    const answer = response.choices[0].message.content || ''

    return res.status(200).json({
      success: true,
      answer,
      citations,
      ragMetadata,
    })
  } catch (error) {
    console.error('RAG augmentation error:', error)
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate answer',
    })
  }
}
