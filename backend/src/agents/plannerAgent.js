import llmService from '../services/llmService.js';

/**
 * Planner Agent — Pure Function
 *
 * Decomposes the user's question into 1–3 retrieval sub-queries.
 * Simple questions pass through unmodified.
 *
 * Input:  { question: string, conversationHistory: string }
 * Output: { subQueries: string[], reasoning: string }
 */
async function plan({ question, conversationHistory = '' }) {
  const startTime = Date.now();

  const systemPrompt = `You are a query planner for a technical documentation assistant. Your job is to analyze the user's question and break it down into optimal search sub-queries.

Rules:
- For simple, direct questions: return just the original question as a single sub-query.
- For complex questions that span multiple topics: break into 2-3 focused sub-queries.
- Never create more than 3 sub-queries.
- Each sub-query should be self-contained and search-friendly.
- Consider conversation history for context if provided.

You MUST respond in valid JSON format ONLY, with no extra text:
{
  "subQueries": ["query1", "query2"],
  "reasoning": "Brief explanation of why you chose these sub-queries"
}`;

  const prompt = `${conversationHistory ? `Conversation history:\n${conversationHistory}\n\n` : ''}User question: ${question}`;

  const response = await llmService.generate({
    prompt,
    systemPrompt,
    temperature: 0.1, // Low temperature for deterministic planning
    maxTokens: 512,
  });

  try {
    // Extract JSON from response (handle markdown code blocks)
    const jsonStr = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(jsonStr);

    return {
      subQueries: parsed.subQueries || [question],
      reasoning: parsed.reasoning || 'Direct query pass-through',
      durationMs: Date.now() - startTime,
    };
  } catch {
    // If LLM doesn't return valid JSON, fall back to using the original question
    console.warn('⚠️  Planner: Failed to parse LLM response, using original question.');
    return {
      subQueries: [question],
      reasoning: 'Fallback: LLM response was not valid JSON',
      durationMs: Date.now() - startTime,
    };
  }
}

export default { plan };
