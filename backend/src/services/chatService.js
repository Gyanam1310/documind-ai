import Conversation from '../models/Conversation.js';

/**
 * Create a new conversation for a user.
 *
 * @param {string} userId
 * @param {string} title
 * @returns {Promise<object>}
 */
async function createConversation(userId, title = 'New Conversation') {
  return Conversation.create({ userId, title, messages: [] });
}

/**
 * Add a message to an existing conversation.
 * Creates a new conversation if conversationId is not provided.
 *
 * @param {object} params
 * @param {string} params.userId
 * @param {string} [params.conversationId]
 * @param {object} params.userMessage - { role: 'user', content: string }
 * @param {object} params.assistantMessage - { role: 'assistant', content: string, sources: [], agentTrace: {} }
 * @returns {Promise<object>} - Updated conversation
 */
async function addMessages({ userId, conversationId, userMessage, assistantMessage }) {
  let conversation;

  if (conversationId) {
    conversation = await Conversation.findOne({
      _id: conversationId,
      userId,
    });

    if (!conversation) {
      const error = new Error('Conversation not found.');
      error.statusCode = 404;
      throw error;
    }
  } else {
    // Create a new conversation with the question as the title
    const title = userMessage.content.substring(0, 80) + (userMessage.content.length > 80 ? '...' : '');
    conversation = await Conversation.create({
      userId,
      title,
      messages: [],
    });
  }

  conversation.messages.push(userMessage);
  conversation.messages.push(assistantMessage);
  await conversation.save();

  return conversation;
}

/**
 * Get conversation history for a user.
 *
 * @param {string} userId
 * @returns {Promise<object[]>}
 */
async function getHistory(userId) {
  return Conversation.find({ userId })
    .select('title messages createdAt updatedAt')
    .sort({ updatedAt: -1 })
    .lean();
}

/**
 * Get a single conversation by ID.
 *
 * @param {string} conversationId
 * @param {string} userId
 * @returns {Promise<object>}
 */
async function getConversation(conversationId, userId) {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    userId,
  });

  if (!conversation) {
    const error = new Error('Conversation not found.');
    error.statusCode = 404;
    throw error;
  }

  return conversation;
}

/**
 * Format conversation history as a string for the agents.
 *
 * @param {object[]} messages - Array of message objects
 * @param {number} maxMessages - Maximum number of recent messages to include
 * @returns {string}
 */
function formatHistory(messages = [], maxMessages = 6) {
  const recent = messages.slice(-maxMessages);
  return recent
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');
}

export default {
  createConversation,
  addMessages,
  getHistory,
  getConversation,
  formatHistory,
};
