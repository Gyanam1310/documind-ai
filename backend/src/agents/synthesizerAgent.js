import llmService from '../services/llmService.js';

/**
 * Synthesizer Agent — Pure Function
 *
 * Composes the final answer using ONLY retrieved context,
 * cites sources, and explicitly says "I don't know" when context is insufficient.
 *
 * Input:  { question: string, mergedChunks: object[], conversationHistory: string }
 * Output: { answer: string, sources: object[], confidence: string }
 */
async function synthesize({ question, mergedChunks, conversationHistory = '' }) {
  const startTime = Date.now();

  // Check if we have any relevant context
  if (!mergedChunks || mergedChunks.length === 0) {
    return {
      answer:
        "I don't have enough information in the uploaded documentation to answer this question. Please make sure relevant documents have been uploaded and indexed.",
      sources: [],
      confidence: 'none',
      durationMs: Date.now() - startTime,
    };
  }

  // Check if all chunks have very low relevance scores
  const avgScore = mergedChunks.reduce((sum, c) => sum + c.score, 0) / mergedChunks.length;

  // Build context from retrieved chunks
  const contextParts = mergedChunks.map((chunk, i) => {
    const docName = chunk.metadata?.documentName || 'Unknown Document';
    return `[Source ${i + 1}: ${docName}]\n${chunk.text}`;
  });

  const context = contextParts.join('\n\n---\n\n');

  const systemPrompt = `You are a helpful technical documentation assistant. Your job is to answer questions based STRICTLY on the provided context.

CRITICAL RULES:
1. Answer ONLY based on the information in the provided context sections.
2. Cite your sources using [Source N] notation inline in your answer.
3. If the context does not contain enough information to fully answer the question, explicitly state: "I don't have enough information in the documentation to fully answer this." and share whatever partial information you found.
4. NEVER make up information that is not in the context.
5. Use markdown formatting for code blocks, lists, and emphasis where appropriate.
6. Be concise but thorough.`;

  const prompt = `${conversationHistory ? `Previous conversation:\n${conversationHistory}\n\n` : ''}Context from documentation:
${context}

Question: ${question}

Provide a well-structured answer based strictly on the context above. Cite sources inline using [Source N].`;

  const answer = await llmService.generate({
    prompt,
    systemPrompt,
    temperature: 0.2, // Low temperature for factual accuracy
    maxTokens: 2048,
  });

  // Build source references
  const sources = mergedChunks.map((chunk) => ({
    documentName: chunk.metadata?.documentName || 'Unknown Document',
    chunkText: chunk.text.substring(0, 200) + (chunk.text.length > 200 ? '...' : ''),
    score: chunk.score,
  }));

  // Determine confidence level
  let confidence = 'high';
  if (avgScore < 0.3) {
    confidence = 'low';
  } else if (avgScore < 0.6) {
    confidence = 'medium';
  }

  return {
    answer,
    sources,
    confidence,
    sourceCount: sources.length,
    durationMs: Date.now() - startTime,
  };
}

export default { synthesize };
