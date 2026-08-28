/**
 * Standalone Retrieval Test Script
 * ─────────────────────────────────
 * Per spec §8 Phase 2: "Verify retrieval works standalone (test script)
 * before touching the UI."
 *
 * This script:
 *  1. Embeds a sample document
 *  2. Stores chunks in ChromaDB
 *  3. Queries the vector store
 *  4. Prints results to verify relevance
 *
 * Usage: npm run test:retrieval
 */

import '../src/config/env.js';
import embeddingService from '../src/services/embeddingService.js';
import vectorService from '../src/services/vectorService.js';

const TEST_COLLECTION = 'documind_test';

const sampleDocument = `
# Getting Started with Express.js

Express.js is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications.

## Installation

To install Express, run:
npm install express

## Hello World

Here is the simplest Express application:

const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});

## Routing

Express supports all HTTP methods:
- app.get() for GET requests
- app.post() for POST requests
- app.put() for PUT requests
- app.delete() for DELETE requests

Route parameters can be accessed via req.params.

## Middleware

Middleware functions have access to the request object, response object, and the next middleware function. They can execute code, modify request/response objects, end the request-response cycle, or call the next middleware.

Common middleware includes:
- express.json() for parsing JSON bodies
- express.static() for serving static files
- cors() for Cross-Origin Resource Sharing
- helmet() for security headers

## Error Handling

Express has a default error handler. Custom error handlers take four arguments: (err, req, res, next). They should be defined after all other middleware and routes.
`;

async function runTest() {
  console.log('🧪 DocuMind AI — Standalone Retrieval Test\n');

  // Check ChromaDB health
  console.log('1️⃣  Checking ChromaDB connection...');
  const isHealthy = await vectorService.healthCheck();
  if (!isHealthy) {
    console.error('❌ ChromaDB is not reachable. Make sure it\'s running:');
    console.error('   docker compose up -d\n');
    process.exit(1);
  }
  console.log('   ✅ ChromaDB is healthy\n');

  // Chunk the sample document
  console.log('2️⃣  Chunking sample document...');
  const chunks = sampleDocument
    .split('\n\n')
    .filter((c) => c.trim().length > 20)
    .map((text, i) => ({ text: text.trim(), position: i }));
  console.log(`   → ${chunks.length} chunks created\n`);

  // Generate embeddings
  console.log('3️⃣  Generating embeddings...');
  const texts = chunks.map((c) => c.text);
  const embeddings = await embeddingService.embedTexts(texts);
  console.log(`   → ${embeddings.length} embeddings generated (dim: ${embeddings[0].length})\n`);

  // Store in vector DB
  console.log('4️⃣  Storing in ChromaDB...');
  const ids = chunks.map((_, i) => `test_chunk_${i}`);
  const metadatas = chunks.map((c) => ({
    documentId: 'test-doc',
    documentName: 'Express.js Getting Started',
    position: c.position,
  }));

  await vectorService.addChunks({
    ids,
    embeddings,
    documents: texts,
    metadatas,
    collectionName: TEST_COLLECTION,
  });
  console.log('   ✅ Chunks stored successfully\n');

  // Run test queries
  const testQueries = [
    'How do I install Express?',
    'What is middleware in Express?',
    'How do I handle errors?',
    'What is quantum computing?', // Intentionally irrelevant — should have low scores
  ];

  console.log('5️⃣  Running test queries...\n');

  for (const query of testQueries) {
    console.log(`   📝 Query: "${query}"`);
    const queryEmbedding = await embeddingService.embedSingle(query);
    const results = await vectorService.query({
      embedding: queryEmbedding,
      topK: 3,
      collectionName: TEST_COLLECTION,
    });

    for (let i = 0; i < results.documents.length; i++) {
      const score = (1 - results.distances[i]).toFixed(4);
      const preview = results.documents[i].substring(0, 100).replace(/\n/g, ' ');
      console.log(`      [${score}] ${preview}...`);
    }
    console.log('');
  }

  // Clean up test collection
  console.log('6️⃣  Cleaning up test data...');
  await vectorService.deleteByIds(ids, TEST_COLLECTION);
  console.log('   ✅ Test data cleaned up\n');

  console.log('🎉 Retrieval test complete! Pipeline is working correctly.\n');
}

runTest().catch((error) => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});
