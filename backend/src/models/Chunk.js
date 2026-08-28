import mongoose from 'mongoose';

const chunkSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
    },
    vectorId: {
      type: String,
      required: true,
    },
    metadata: {
      position: { type: Number, default: 0 },
      page: { type: Number, default: null },
      source: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

const Chunk = mongoose.model('Chunk', chunkSchema);

export default Chunk;
