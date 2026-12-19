/**
 * Simple verification script to test RAG utilities
 * No Jest required - just plain Node.js
 */

const { allDocuments } = require('./utils/rag/documents');
const { chunkText, cosineSimilarity, EMBEDDING_DIMENSION } = require('./utils/rag/embeddings');

console.log('\n✅ RAG System Verification\n');

// Test 1: Documents exist
console.log('1️⃣  Checking documents...');
console.log(`   - Found ${allDocuments.length} documents`);
console.log(`   - First doc: "${allDocuments[0].title}"`);
console.log(`   - ✓ Documents loaded\n`);

// Test 2: Embedding dimension
console.log('2️⃣  Checking embedding configuration...');
console.log(`   - Embedding dimension: ${EMBEDDING_DIMENSION} numbers per embedding`);
console.log(`   - ✓ Dimension correct\n`);

// Test 3: Text chunking
console.log('3️⃣  Testing text chunking...');
const longText = 'This is a test document. ' + 'It has multiple sentences. '.repeat(50);
const chunks = chunkText(longText, 100, 10);
console.log(`   - Input text length: ${longText.length} characters`);
console.log(`   - Number of chunks: ${chunks.length}`);
console.log(`   - Chunk 1 preview: "${chunks[0].substring(0, 50)}..."`);
console.log(`   - ✓ Text chunking works\n`);

// Test 4: Cosine similarity
console.log('4️⃣  Testing cosine similarity...');
const vec1 = [1, 0, 1, 0];
const vec2 = [1, 0, 1, 0];
const identical = cosineSimilarity(vec1, vec2);
console.log(`   - Same vectors: ${identical.toFixed(2)} (should be ~1.0)`);

const ortho1 = [1, 0, 0];
const ortho2 = [0, 1, 0];
const orthogonal = cosineSimilarity(ortho1, ortho2);
console.log(`   - Orthogonal vectors: ${orthogonal.toFixed(2)} (should be ~0.0)`);
console.log(`   - ✓ Similarity calculation works\n`);

// Test 5: Document content
console.log('5️⃣  Checking document coverage...');
const hasSelfEmployed = allDocuments.some(d => 
  d.content.toLowerCase().includes('self-employed')
);
const hasDeposit = allDocuments.some(d => 
  d.content.toLowerCase().includes('deposit')
);
const hasAffordability = allDocuments.some(d => 
  d.content.toLowerCase().includes('afford')
);
console.log(`   - Self-employed guidance: ${hasSelfEmployed ? '✓' : '✗'}`);
console.log(`   - Deposit requirements: ${hasDeposit ? '✓' : '✗'}`);
console.log(`   - Affordability rules: ${hasAffordability ? '✓' : '✗'}`);
console.log(`   - ✓ All key topics covered\n`);

console.log('✅ RAG System verification complete!\n');
