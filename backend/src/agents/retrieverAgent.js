import embeddingService from '../services/embeddingService.js';
import vectorService from '../services/vectorService.js';

/**
 * Retriever Agent — Pure Function
 *
 * Takes sub-queries from the Planner, runs semantic search per sub-query,
 * deduplicates and merges results.
 *
 * Input:  { subQueries: string[], topK?: number }
 * Output: { results: { query, chunks[], scores[] }[], mergedChunks: object[], mergedChunkCount: number }
 */
async function retrieve({ subQueries, topK = 5 }) {
  const startTime = Date.now();

  const results = [];

  for (const query of subQueries) {
    // Embed the sub-query
    const queryEmbedding = await embeddingService.embedSingle(query);

    // Search vector store
    const searchResults = await vectorService.query({
      embedding: queryEmbedding,
      topK,
    });

    const chunks = searchResults.documents.map((text, i) => ({
      text,
      vectorId: searchResults.ids[i],
      metadata: searchResults.metadatas[i],
      // ChromaDB returns distances (lower = more similar for cosine)
      // Convert to similarity score (1 - distance)
      score: searchResults.distances[i] != null
        ? parseFloat((1 - searchResults.distances[i]).toFixed(4))
        : 0,
    }));

    results.push({
      query,
      chunks,
      chunkCount: chunks.length,
    });
  }

  // Deduplicate and merge chunks across all sub-queries
  const seenIds = new Set();
  const mergedChunks = [];

  for (const result of results) {
    for (const chunk of result.chunks) {
      if (!seenIds.has(chunk.vectorId)) {
        seenIds.add(chunk.vectorId);
        mergedChunks.push(chunk);
      }
    }
  }

  // Sort by score (highest first)
  mergedChunks.sort((a, b) => b.score - a.score);

  return {
    results,
    mergedChunks,
    mergedChunkCount: mergedChunks.length,
    durationMs: Date.now() - startTime,
  };
}

export default { retrieve };
