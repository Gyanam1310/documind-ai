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
 * Generate a text completion from an LLM.
 * Provider-agnostic: reads LLM_PROVIDER env var and dispatches.
 *
 * @param {object} params
 * @param {string} params.prompt - The prompt to send
 * @param {string} [params.systemPrompt] - System-level instructions
 * @param {number} [params.temperature] - Sampling temperature (0-1)
 * @param {number} [params.maxTokens] - Maximum tokens in response
 * @returns {Promise<string>} - Generated text
 */
async function generate({ prompt, systemPrompt = '', temperature = 0.3, maxTokens = 2048 }) {
  if (env.LLM_PROVIDER === 'openai') {
    return generateWithOpenAI({ prompt, systemPrompt, temperature, maxTokens });
  }
  return generateWithGemini({ prompt, systemPrompt, temperature, maxTokens });
}

/**
 * Generate text using Google Gemini.
 */
async function generateWithGemini({ prompt, systemPrompt, temperature, maxTokens }) {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: 'gemini-3.6-flash',
    generationConfig: {
      // Note: Gemini 3.6 Flash does not support temperature, top_p, or top_k.
      // We rely on system prompt instructions for output style/determinism.
      maxOutputTokens: maxTokens,
    },
    ...(systemPrompt && {
      systemInstruction: systemPrompt,
    }),
  });

  const result = await model.generateContent(prompt);
  const response = result.response;
  return response.text();
}

/**
 * Generate text using OpenAI.
 * Placeholder — swap in the OpenAI SDK when needed.
 */
async function generateWithOpenAI({ prompt, systemPrompt, temperature, maxTokens }) {
  const { default: OpenAI } = await import('openai');
  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: prompt });

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    temperature,
    max_tokens: maxTokens,
  });

  return response.choices[0].message.content;
}

export default { generate };
