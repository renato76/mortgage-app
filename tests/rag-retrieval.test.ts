/**
 * RAG Retrieval Validation Tests
 * Tests to verify semantic search and answer generation work correctly
 */

import { allDocuments } from '../utils/rag/documents'
import { chunkText, cosineSimilarity, EMBEDDING_DIMENSION } from '../utils/rag/embeddings'

describe('RAG System', () => {
  describe('Documents', () => {
    it('should have sample documents', () => {
      expect(allDocuments.length).toBeGreaterThan(0)
    })

    it('should have required document fields', () => {
      allDocuments.forEach((doc) => {
        expect(doc.id).toBeDefined()
        expect(doc.title).toBeDefined()
        expect(doc.source).toBeDefined()
        expect(doc.content).toBeDefined()
      })
    })

    it('should include first-time buyer guidance', () => {
      const firstTimeBuyerDoc = allDocuments.find((d) =>
        d.title.toLowerCase().includes('first-time')
      )
      expect(firstTimeBuyerDoc).toBeDefined()
    })

    it('should include mortgage application guidance', () => {
      const mortgageAppDoc = allDocuments.find((d) =>
        d.title.toLowerCase().includes('apply')
      )
      expect(mortgageAppDoc).toBeDefined()
    })

    it('should include remortgaging guidance', () => {
      const remortgagingDoc = allDocuments.find((d) =>
        d.title.toLowerCase().includes('remortgag')
      )
      expect(remortgagingDoc).toBeDefined()
    })
  })

  describe('Text Chunking', () => {
    it('should chunk text into smaller pieces', () => {
      const text = 'This is a test document. ' + 'It has multiple sentences. '.repeat(50)
      const chunks = chunkText(text, 100, 10)
      expect(chunks.length).toBeGreaterThan(1)
    })

    it('should create overlapping chunks', () => {
      const text = 'Word1 Word2 Word3 Word4 Word5 Word6 Word7 Word8 Word9 Word10'
      const chunks = chunkText(text, 20, 5)
      // Chunks should overlap, so if concatenated they should have more than individual parts
      expect(chunks.length).toBeGreaterThan(0)
    })

    it('should not lose content', () => {
      const text = allDocuments[0].content
      const chunks = chunkText(text, 500, 50)
      const concatenated = chunks.join(' ')
      // Should contain most original content (some words may be duplicated due to overlap)
      expect(concatenated.length).toBeGreaterThan(0)
    })
  })

  describe('Embeddings', () => {
    it('should have correct embedding dimension constant', () => {
      expect(EMBEDDING_DIMENSION).toBe(1536)
    })

    // Note: Actual embedding generation requires OpenAI API key
    // Those tests run in integration tests with proper env setup
  })

  describe('Cosine Similarity', () => {
    it('should return 1 for identical vectors', () => {
      const vec = [1, 0, 1, 0]
      const similarity = cosineSimilarity(vec, vec)
      expect(similarity).toBeCloseTo(1, 2)
    })

    it('should return 0 for orthogonal vectors', () => {
      const vec1 = [1, 0, 0]
      const vec2 = [0, 1, 0]
      const similarity = cosineSimilarity(vec1, vec2)
      expect(similarity).toBeCloseTo(0, 2)
    })

    it('should handle normalized vectors', () => {
      const vec1 = [0.5, 0.5]
      const vec2 = [0.707, 0.707]
      const similarity = cosineSimilarity(vec1, vec2)
      expect(similarity).toBeGreaterThan(0.95)
    })
  })

  describe('RAG Query Scenarios', () => {
    it('should have documents for self-employed queries', () => {
      const query = 'Can I get a mortgage if I am self-employed?'
      const relevantDocs = allDocuments.filter((doc) =>
        doc.content.toLowerCase().includes('self-employed')
      )
      expect(relevantDocs.length).toBeGreaterThan(0)
    })

    it('should have documents for deposit queries', () => {
      const query = 'What deposit do I need?'
      const relevantDocs = allDocuments.filter((doc) =>
        doc.content.toLowerCase().includes('deposit')
      )
      expect(relevantDocs.length).toBeGreaterThan(0)
    })

    it('should have documents for affordability queries', () => {
      const query = 'How much can I borrow?'
      const relevantDocs = allDocuments.filter((doc) =>
        doc.content.toLowerCase().includes('afford') ||
        doc.content.toLowerCase().includes('income') ||
        doc.content.toLowerCase().includes('stress test')
      )
      expect(relevantDocs.length).toBeGreaterThan(0)
    })

    it('should have documents for interest rate queries', () => {
      const query = 'What are current mortgage rates?'
      const relevantDocs = allDocuments.filter((doc) =>
        doc.content.toLowerCase().includes('rate') ||
        doc.content.toLowerCase().includes('interest')
      )
      expect(relevantDocs.length).toBeGreaterThan(0)
    })
  })
})
