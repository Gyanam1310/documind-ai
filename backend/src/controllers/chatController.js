import orchestrator from '../agents/orchestrator.js';
import chatService from '../services/chatService.js';

/**
 * POST /api/chat — Process a question through the agent pipeline.
 */
async function sendMessage(req, res, next) {
  try {
    const { question, conversationId } = req.body;

    if (!question || question.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Question is required.',
      });
    }

    // Get conversation history for context
    let conversationHistory = '';
    if (conversationId) {
      try {
        const conversation = await chatService.getConversation(
          conversationId,
          req.user._id
        );
        conversationHistory = chatService.formatHistory(conversation.messages);
      } catch {
        // New conversation if not found
      }
    }

    // Run the agent pipeline
    const result = await orchestrator.run({
      question: question.trim(),
      conversationHistory,
    });

    // Persist to conversation history
    const conversation = await chatService.addMessages({
      userId: req.user._id,
      conversationId: conversationId || null,
      userMessage: {
        role: 'user',
        content: question.trim(),
      },
      assistantMessage: {
        role: 'assistant',
        content: result.answer,
        sources: result.sources,
        agentTrace: result.agentTrace,
      },
    });

    res.status(200).json({
      success: true,
      data: {
        conversationId: conversation._id,
        answer: result.answer,
        sources: result.sources,
        agentTrace: result.agentTrace,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/chat/history — Get all conversations for the current user.
 */
async function getHistory(req, res, next) {
  try {
    const conversations = await chatService.getHistory(req.user._id);

    res.status(200).json({
      success: true,
      data: { conversations },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/chat/:id — Get a single conversation.
 */
async function getConversation(req, res, next) {
  try {
    const conversation = await chatService.getConversation(
      req.params.id,
      req.user._id
    );

    res.status(200).json({
      success: true,
      data: { conversation },
    });
  } catch (error) {
    next(error);
  }
}

export default { sendMessage, getHistory, getConversation };
