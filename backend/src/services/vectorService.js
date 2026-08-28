import { ChromaClient } from 'chromadb';
import env from '../config/env.js';

let client = null;

/**
 * Get or initialize the ChromaDB client.
 */
function getClient() {
  if (!client) {
    const url = new URL(env.CHROMA_URL);
    client = new ChromaClient({
      ssl: url.protocol === 'https:',
      host: url.hostname,
      port: parseInt(url.port, 10) || (url.protocol === 'https:' ? 443 : 8000),
    });
  }
  return client;
}

const dummyEF = {
  generate: async (texts) => {
    throw new Error('ChromaDB internal embedding generation should not be called when embeddings are supplied manually.');
  }
};

/**
 * Get or create a collection in ChromaDB.
 *
 * @param {string} name - Collection name
 * @returns {Promise<object>} - ChromaDB collection
 */
async function getOrCreateCollection(name = 'documind') {
  const chroma = getClient();
  return chroma.getOrCreateCollection({
    name,
    metadata: { 'hnsw:space': 'cosine' },
    embeddingFunction: dummyEF,
  });
}

/**
 * Add chunks with pre-computed embeddings to the vector store.
 *
 * @param {object} params
 * @param {string[]} params.ids - Unique IDs for each chunk
 * @param {number[][]} params.embeddings - Pre-computed embedding vectors
 * @param {string[]} params.documents - Text content of each chunk
 * @param {object[]} params.metadatas - Metadata for each chunk
 * @param {string} [params.collectionName] - Collection name
 */
async function addChunks({ ids, embeddings, documents, metadatas, collectionName = 'documind' }) {
  const collection = await getOrCreateCollection(collectionName);

  // ChromaDB has a batch limit, so we add in groups
  const batchSize = 100;
  for (let i = 0; i < ids.length; i += batchSize) {
    await collection.add({
      ids: ids.slice(i, i + batchSize),
      embeddings: embeddings.slice(i, i + batchSize),
      documents: documents.slice(i, i + batchSize),
      metadatas: metadatas.slice(i, i + batchSize),
    });
  }
}

/**
 * Query the vector store for similar chunks.
 *
 * @param {object} params
 * @param {number[]} params.embedding - Query embedding vector
 * @param {number} [params.topK=5] - Number of results to return
 * @param {string} [params.collectionName] - Collection name
 * @returns {Promise<{ ids: string[], documents: string[], metadatas: object[], distances: number[] }>}
 */
async function query({ embedding, topK = 5, collectionName = 'documind' }) {
  const collection = await getOrCreateCollection(collectionName);

  const results = await collection.query({
    queryEmbeddings: [embedding],
    nResults: topK,
  });

  return {
    ids: results.ids[0] || [],
    documents: results.documents[0] || [],
    metadatas: results.metadatas[0] || [],
    distances: results.distances[0] || [],
  };
}

/**
 * Delete a collection (used when deleting a document and its chunks).
 * Since we use a single collection, we delete by IDs instead.
 *
 * @param {string[]} ids - Chunk IDs to delete
 * @param {string} [collectionName] - Collection name
 */
async function deleteByIds(ids, collectionName = 'documind') {
  if (ids.length === 0) return;
  const collection = await getOrCreateCollection(collectionName);
  await collection.delete({ ids });
}

/**
 * Check if ChromaDB is reachable.
 */
async function healthCheck() {
  try {
    const chroma = getClient();
    await chroma.heartbeat();
    return true;
  } catch {
    return false;
  }
}

export default { addChunks, query, deleteByIds, healthCheck, getOrCreateCollection };
