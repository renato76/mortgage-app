/**
 * Helper to augment chatbot answers with RAG context
 * - Retrieves relevant documents
 * - Formats them for system prompt injection
 * - Returns citation metadata for frontend
 */

import { retrieveDocuments } from './retrieval'

export interface Citation {
  id: string
  title: string
  url?: string
  source: string
  pageNumber?: number
}

export interface AugmentedContext {
  contextText: string
  citations: Citation[]
  relevantResults: boolean
}

/**
 * Retrieve relevant documents for a question and format for system prompt
 * @param question User's question
 * @param threshold Minimum similarity score (0.65 recommended)
 * @returns Context to inject into system prompt + citation metadata
 */
export async function augmentQuestionWithRAG(
  question: string,
  threshold: number = 0.5
): Promise<AugmentedContext> {
  try {
    // Import generateEmbedding here to avoid circular imports
    const { generateEmbedding } = await import('./embeddings')
    
    console.log(`🔍 RAG: Retrieving documents for question: "${question}"`)
    console.log(`🔍 RAG: Threshold = ${threshold}, topK = 3`)
    
    // Retrieve documents from vector database
    const ragResult = await retrieveDocuments(
      question,
      { topK: 3, similarityThreshold: threshold },
      generateEmbedding
    )

    console.log(`🔍 RAG: Retrieved ${ragResult.results.length} documents`)
    if (ragResult.results.length > 0) {
      ragResult.results.forEach((doc, idx) => {
        console.log(`  [${idx + 1}] ${doc.title} (similarity: ${doc.similarity})`)
      })
    }

    // If no results meet threshold, return empty context
    if (ragResult.results.length === 0) {
      console.log(`⚠️  RAG: No results met threshold ${threshold}`)
      return {
        contextText: '',
        citations: [],
        relevantResults: false,
      }
    }

    // Build citations array for frontend
    const citations: Citation[] = ragResult.results.map((doc, index) => ({
      id: String(index + 1),
      title: doc.title,
      url: doc.url,
      source: doc.source,
      pageNumber: doc.pageNumber,
    }))

    // Build context text for system prompt
    const contextText = `
You have access to the following mortgage guidance documents to answer this question:

${ragResult.results
  .map(
    (doc, index) => `
[${index + 1}] "${doc.title}" (${doc.source}${doc.pageNumber ? `, page ${doc.pageNumber}` : ''})
${doc.content}
`,
  )
  .join('\n')}

Use these sources in your answer. When referencing information from a source, include a citation like [1], [2], etc. matching the numbered sources above.
`.trim()

    return {
      contextText,
      citations,
      relevantResults: true,
    }
  } catch (error) {
    console.error('RAG augmentation error:', error)
    // Fail gracefully - return empty context so chatbot can still answer
    return {
      contextText: '',
      citations: [],
      relevantResults: false,
    }
  }
}

/**
 * Generate an answer with inline citations using RAG context
 * @param question User's question
 * @param ragContext Formatted RAG documents with [1], [2], etc.
 * @returns Answer text with inline [1], [2], [3] citations
 */
export async function generateCitedAnswer(
  question: string,
  ragContext: string
): Promise<string> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured')
  }

  const { OpenAI } = await import('openai')
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a UK mortgage assistant. Answer the user's question using ONLY the provided source documents.

CRITICAL: You MUST include inline citations in square brackets like [1], [2], [3], etc. whenever you reference information from a source.
- [1] refers to the first source in the list below
- [2] refers to the second source
- And so on...

Do NOT use numbered lists (1., 2., 3.). Use only inline citations [1], [2], [3].
Do NOT invent information not in the sources.
Be concise and accurate.

${ragContext}`,
      },
      {
        role: 'user',
        content: question,
      },
    ],
  })

  const answer = response.choices[0]?.message?.content

  if (!answer) {
    throw new Error('Failed to generate answer from OpenAI')
  }

  return answer
}
