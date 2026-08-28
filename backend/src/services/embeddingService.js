import { GoogleGenerativeAI } from '@google/generative-ai';
import env from '../config/env.js';

let geminiClient = null;

/**
 * Get or initialize the Gemini client.
 */
function getGeminiClient() {
  if (!geminiClient) {
    geminiClient = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  }
  return geminiClient;
}

/**
 * Generate embeddings for an array of texts.
 * Provider-agnostic: reads LLM_PROVIDER env var and dispatches.
 *
 * @param {string[]} texts - Array of text strings to embed
 * @returns {Promise<number[][]>} - Array of embedding vectors
 */
async function embedTexts(texts) {
  if (env.LLM_PROVIDER === 'openai') {
    return embedWithOpenAI(texts);
  }
  return embedWithGemini(texts);
}

/**
 * Generate a single embedding for one text.
 *
 * @param {string} text - Text to embed
 * @returns {Promise<number[]>} - Embedding vector
 */
async function embedSingle(text) {
  const results = await embedTexts([text]);
  return results[0];
}

/**
 * Embed texts using Google Gemini.
 */
async function embedWithGemini(texts) {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'gemini-embedding-001' });

  const embeddings = [];

  // Batch in groups of 100 (Gemini limit)
  const batchSize = 100;
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);

    const result = await model.batchEmbedContents({
      requests: batch.map((text) => ({
        content: { parts: [{ text }] },
      })),
    });

    embeddings.push(...result.embeddings.map((e) => e.values));
  }

  return embeddings;
}

/**
 * Embed texts using OpenAI.
 * Placeholder — swap in the OpenAI SDK when needed.
 */
async function embedWithOpenAI(texts) {
  // Dynamic import to avoid requiring openai package when using Gemini
  const { default: OpenAI } = await import('openai');
  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: texts,
  });

  return response.data.map((d) => d.embedding);
}

export default { embedTexts, embedSingle };
