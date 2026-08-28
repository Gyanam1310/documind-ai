import plannerAgent from './plannerAgent.js';
import retrieverAgent from './retrieverAgent.js';
import synthesizerAgent from './synthesizerAgent.js';

/**
 * Orchestrator — Runs the 3-agent pipeline in sequence:
 *   Planner → Retriever → Synthesizer
 *
 * Logs each step into an agentTrace object for transparency.
 *
 * @param {object} params
 * @param {string} params.question - The user's question
 * @param {string} [params.conversationHistory] - Formatted conversation history
 * @returns {Promise<{ answer: string, sources: object[], agentTrace: object }>}
 */
async function run({ question, conversationHistory = '' }) {
  const totalStart = Date.now();

  console.log(`\n🤖 Orchestrator: Processing question: "${question}"`);

  // ── Step 1: Planner ──────────────────────────────
  console.log('   📋 Step 1: Planning...');
  const planResult = await plannerAgent.plan({
    question,
    conversationHistory,
  });
  console.log(`   → Sub-queries: ${planResult.subQueries.join(' | ')}`);

  // ── Step 2: Retriever ────────────────────────────
  console.log('   🔍 Step 2: Retrieving...');
  const retrieveResult = await retrieverAgent.retrieve({
    subQueries: planResult.subQueries,
    topK: 5,
  });
  console.log(`   → Found ${retrieveResult.mergedChunkCount} unique chunks`);

  // ── Step 3: Synthesizer ──────────────────────────
  console.log('   ✍️  Step 3: Synthesizing...');
  const synthesizeResult = await synthesizerAgent.synthesize({
    question,
    mergedChunks: retrieveResult.mergedChunks,
    conversationHistory,
  });
  console.log(`   → Confidence: ${synthesizeResult.confidence}`);

  const totalDurationMs = Date.now() - totalStart;
  console.log(`   ✅ Done in ${totalDurationMs}ms\n`);

  // Build the agent trace for the UI
  const agentTrace = {
    planner: {
      subQueries: planResult.subQueries,
      reasoning: planResult.reasoning,
      durationMs: planResult.durationMs,
    },
    retriever: {
      results: retrieveResult.results.map((r) => ({
        query: r.query,
        chunkCount: r.chunkCount,
      })),
      mergedChunkCount: retrieveResult.mergedChunkCount,
      durationMs: retrieveResult.durationMs,
    },
    synthesizer: {
      confidence: synthesizeResult.confidence,
      sourceCount: synthesizeResult.sourceCount,
      durationMs: synthesizeResult.durationMs,
    },
    totalDurationMs,
  };

  return {
    answer: synthesizeResult.answer,
    sources: synthesizeResult.sources,
    agentTrace,
  };
}

export default { run };
