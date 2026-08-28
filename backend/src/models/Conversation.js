import mongoose from 'mongoose';

const sourceSchema = new mongoose.Schema(
  {
    documentName: { type: String },
    chunkText: { type: String },
    score: { type: Number },
  },
  { _id: false }
);

const agentTraceSchema = new mongoose.Schema(
  {
    planner: {
      subQueries: [{ type: String }],
      reasoning: { type: String },
      durationMs: { type: Number },
    },
    retriever: {
      results: [
        {
          query: { type: String },
          chunkCount: { type: Number },
        },
      ],
      mergedChunkCount: { type: Number },
      durationMs: { type: Number },
    },
    synthesizer: {
      confidence: { type: String },
      sourceCount: { type: Number },
      durationMs: { type: Number },
    },
    totalDurationMs: { type: Number },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    sources: [sourceSchema],
    agentTrace: agentTraceSchema,
  },
  {
    timestamps: true,
  }
);

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'New Conversation',
    },
    messages: [messageSchema],
  },
  {
    timestamps: true,
  }
);

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;
