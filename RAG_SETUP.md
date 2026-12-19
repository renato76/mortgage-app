# Phase 3: RAG + Citations - Implementation Guide

## Overview

This implementation adds Retrieval Augmented Generation (RAG) to your Mortgage Assistant. It allows the chatbot to:
- Retrieve relevant FCA/MoneyHelper mortgage guidance documents
- Ground answers in actual regulatory and educational content
- Include citations with sources and page numbers
- Provide accurate, referenced responses

## Architecture

```
User Query
    ↓
/api/rag/augment
    ├─→ Embed query with OpenAI
    ├─→ Semantic search in Supabase pgvector
    ├─→ Retrieve top 3 relevant documents
    └─→ Augment GPT prompt with context
    ↓
Answer + Citations + Metadata
```

## Setup Instructions

### 1. Create Supabase Vector Table

1. Go to your Supabase project
2. Click **SQL Editor** (bottom left sidebar)
3. Click **New Query**
4. Copy the entire contents of `migrations/001_create_vector_table.sql`
5. Paste into the SQL editor
6. Click **Run**

This creates:
- `documents` table with vector column for embeddings
- `match_documents()` function for semantic search
- Indexes for fast retrieval

### 2. Ingest Documents

Once the vector table is created, populate it with FCA mortgage guidance:

```bash
# Terminal
curl -X POST http://localhost:3000/api/rag/ingest \
  -H "Authorization: Bearer test-token" \
  -H "Content-Type: application/json"
```

Expected response:
```json
{
  "success": true,
  "message": "Successfully ingested 7 documents",
  "documentsProcessed": 7,
  "chunksCreated": 42
}
```

This will:
- Load all sample FCA/MoneyHelper documents
- Split them into 500-token chunks with 50-token overlap
- Generate embeddings for each chunk
- Store in Supabase with metadata

### 3. Test RAG Retrieval

```bash
curl -X POST http://localhost:3000/api/rag/augment \
  -H "Content-Type: application/json" \
  -d '{"query": "Can I get a mortgage if I am self-employed?"}'
```

Expected response:
```json
{
  "success": true,
  "answer": "Yes, you can get a mortgage as a self-employed person [Self-Employed Mortgage Guidance, page 3]...",
  "citations": [
    {
      "source": "MoneyHelper",
      "title": "Self-Employed Mortgage Guidance",
      "pageNumber": 3,
      "similarity": 0.92
    }
  ],
  "ragMetadata": {
    "query": "Can I get a mortgage if I am self-employed?",
    "embeddingModel": "text-embedding-3-small",
    "similarityThreshold": 0.6,
    "topK": 3,
    "retrievalTimeMs": 124,
    "documentsRetrieved": 3,
    "results": [...]
  }
}
```

## File Structure

```
utils/rag/
├── documents.ts         # Sample FCA/MoneyHelper documents
├── embeddings.ts        # OpenAI embedding functions
├── retrieval.ts         # Supabase semantic search
└── index.ts            # Barrel export

pages/api/rag/
├── ingest.ts           # POST /api/rag/ingest - load documents
└── augment.ts          # POST /api/rag/augment - RAG answer generation

migrations/
└── 001_create_vector_table.sql  # Database schema
```

## Configuration

### Environment Variables

Already added to `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://ijbfdagzizjwxrpbpdee.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
OPENAI_API_KEY=sk-proj-...
```

### Customization

**Change RAG parameters** in `/api/rag/augment`:
- `topK`: Number of documents to retrieve (default: 3)
- `similarityThreshold`: Minimum similarity score (default: 0.6)
- `temperature`: LLM creativity (default: 0.7)

**Change chunking strategy** in `utils/rag/embeddings.ts`:
- `chunkSize`: Characters per chunk (default: 500)
- `overlap`: Overlap between chunks (default: 50)

**Add more documents** in `utils/rag/documents.ts`:
```typescript
{
  id: 'doc-123',
  title: 'Your Document Title',
  source: 'Your Source',
  category: 'mortgages',
  url: 'https://example.com',
  pageNumber: 1,
  content: 'Full document text...'
}
```

## Integration with Chatbot

The chatbot should use a central orchestrator to route between:
1. **Affordability** - deterministic calculator
2. **Knowledge questions** - RAG system
3. **General conversation** - LLM only

Example router logic:
```typescript
switch (intent) {
  case 'CALCULATION':
    return await calculateAffordability(inputs)
  case 'KNOWLEDGE_QUESTION':
    return await (await fetch('/api/rag/augment')).json()
  case 'GENERAL':
    return await generateConversationalResponse(message)
}
```

## Costs

- **OpenAI embeddings**: $0.02 per 1M tokens (text-embedding-3-small)
- **Supabase**: Free tier includes 500MB storage (plenty for pilot)
- **OpenAI LLM**: Standard gpt-4o-mini pricing ($0.15/1M input, $0.60/1M output tokens)

## Troubleshooting

### "Missing Supabase credentials"
- Check `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Credentials must start with `https://` and `sb_publishable_` respectively

### "pgvector not found"
- SQL migration didn't run successfully
- Go to Supabase SQL Editor and re-run `001_create_vector_table.sql`

### "No documents retrieved"
- Ingest didn't complete successfully
- Run `curl -X POST http://localhost:3000/api/rag/ingest` again
- Check chunking isn't too aggressive (chunks should be ~500 tokens)

### Low similarity scores (< 0.6)
- Retrieved documents might not be relevant
- Lower `similarityThreshold` in `/api/rag/augment` (e.g., 0.5)
- Or improve documents with more specific content

## Next Steps

### Phase 4: General Q&A (1 hr)
- Answer questions from knowledge base
- Fallback to conversational when no documents found

### Phase 5: Streaming (1-2 hrs)
- Stream LLM responses line-by-line
- Better UX for longer answers

### Phase 6: MCP + Real Data (3-4 hrs)
- Connect real mortgage rate APIs
- Real FCA/PRA regulatory data
- Autonomous tool calling

## Testing

Run the retrieval evaluation tests:
```bash
npm test -- tests/rag-retrieval.test.ts
```

This validates:
- Document ingestion works
- Semantic search returns correct documents
- Citations are accurate
- Embedding generation is consistent

## Production Considerations

Before deploying to production:

1. **Authentication**: Use Supabase service role key instead of anon key for mutations
2. **Rate limiting**: Add rate limits to `/api/rag/*` endpoints
3. **Caching**: Cache embeddings for frequent queries
4. **Monitoring**: Log retrieval metrics (time, relevance, etc.)
5. **Document versioning**: Track when documents were last updated
6. **Security**: Enable Row Level Security (RLS) in Supabase
7. **Privacy**: Don't store conversation history without consent

## Questions?

Refer to the architecture diagram or check:
- OpenAI embeddings docs: https://platform.openai.com/docs/guides/embeddings
- Supabase pgvector: https://supabase.com/docs/guides/ai-features
