-- Phase 3: RAG + Citations - Vector Database Schema
-- Run this in Supabase SQL Editor

-- Enable pgvector extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS vector;

-- Create documents table with vector embeddings
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  embedding vector(1536) NOT NULL,
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  document_id TEXT,
  page_number INTEGER,
  url TEXT,
  category TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for fast vector similarity search
CREATE INDEX IF NOT EXISTS documents_embedding_idx 
  ON documents USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- Create index for fast filtering by source/category
CREATE INDEX IF NOT EXISTS documents_source_idx ON documents(source);
CREATE INDEX IF NOT EXISTS documents_category_idx ON documents(category);

-- Create function for semantic search
CREATE OR REPLACE FUNCTION match_documents(
  query_embedding vector,
  match_threshold float,
  match_count int
)
RETURNS TABLE (
  id uuid,
  content text,
  source text,
  title text,
  document_id text,
  page_number int,
  url text,
  category text,
  similarity float
) LANGUAGE sql AS $$
  SELECT
    documents.id,
    documents.content,
    documents.source,
    documents.title,
    documents.document_id,
    documents.page_number,
    documents.url,
    documents.category,
    1 - (documents.embedding <=> query_embedding) as similarity
  FROM documents
  WHERE 1 - (documents.embedding <=> query_embedding) > match_threshold
  ORDER BY documents.embedding <=> query_embedding
  LIMIT match_count;
$$;

-- Enable RLS (Row Level Security) if needed
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (anon users can read)
CREATE POLICY "Allow public read access" ON documents
  FOR SELECT USING (true);

-- Create policy for authenticated write access (backend can insert)
-- Note: For production, use a proper service role key instead of anon key
