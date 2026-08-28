import crypto from 'crypto';
import fs from 'fs/promises';
import DocumentModel from '../models/Document.js';
import Chunk from '../models/Chunk.js';
import textExtractor from '../utils/textExtractor.js';
import chunker from '../utils/chunker.js';
import embeddingService from './embeddingService.js';
import vectorService from './vectorService.js';

/**
 * Process an uploaded document through the full indexing pipeline:
 * extract text → chunk → embed → store in vector DB → update status.
 *
 * @param {object} params
 * @param {string} params.filePath - Path to uploaded file
 * @param {string} params.originalName - Original filename
 * @param {string} params.mimeType - File MIME type
 * @param {number} params.fileSize - File size in bytes
 * @param {string} params.uploaderId - User ID of uploader
 * @returns {Promise<object>} - The created Document record
 */
async function processDocument({ filePath, originalName, mimeType, fileSize, uploaderId }) {
  // Create document record with processing status
  const doc = await DocumentModel.create({
    filename: filePath.split(/[/\\]/).pop(),
    originalName,
    mimeType,
    fileSize,
    uploader: uploaderId,
    status: 'processing',
  });

  // Run the pipeline asynchronously so the upload response returns quickly
  indexDocument(doc, filePath, mimeType).catch((error) => {
    console.error(`❌ Document indexing failed for ${doc._id}:`, error.message);
  });

  return doc;
}

/**
 * The actual indexing pipeline. Runs in the background after upload.
 */
async function indexDocument(doc, filePath, mimeType) {
  try {
    // Step 1: Extract text
    console.log(`📄 Extracting text from ${doc.originalName}...`);
    const rawText = await textExtractor.extractText(filePath, mimeType);

    // Step 2: Chunk text
    console.log(`✂️  Chunking text (${rawText.length} chars)...`);
    const chunks = chunker.chunkText(rawText, {
      chunkSize: 1500,
      chunkOverlap: 200,
    });

    if (chunks.length === 0) {
      throw new Error('No chunks produced from document text.');
    }

    console.log(`   → ${chunks.length} chunks created`);

    // Step 3: Generate embeddings
    console.log(`🧠 Generating embeddings...`);
    const texts = chunks.map((c) => c.text);
    const embeddings = await embeddingService.embedTexts(texts);

    // Step 4: Store in vector DB
    console.log(`💾 Storing in vector database...`);
    const ids = chunks.map((_, i) => `${doc._id}_chunk_${i}`);
    const metadatas = chunks.map((c) => ({
      documentId: doc._id.toString(),
      documentName: doc.originalName,
      position: c.position,
    }));

    await vectorService.addChunks({
      ids,
      embeddings,
      documents: texts,
      metadatas,
    });

    // Step 5: Save chunk records to MongoDB
    const chunkRecords = chunks.map((c, i) => ({
      documentId: doc._id,
      text: c.text,
      vectorId: ids[i],
      metadata: {
        position: c.position,
        source: doc.originalName,
      },
    }));

    await Chunk.insertMany(chunkRecords);

    // Step 6: Update document status
    doc.status = 'indexed';
    doc.chunkCount = chunks.length;
    await doc.save();

    console.log(`✅ Document ${doc.originalName} indexed successfully (${chunks.length} chunks)`);

    // Clean up uploaded file after successful indexing
    try {
      await fs.unlink(filePath);
    } catch {
      // File cleanup is non-critical
    }
  } catch (error) {
    doc.status = 'failed';
    doc.errorMessage = error.message;
    await doc.save();
    throw error;
  }
}

/**
 * List all documents, optionally filtered by uploader.
 */
async function listDocuments(userId = null) {
  const filter = userId ? { uploader: userId } : {};
  return DocumentModel.find(filter)
    .populate('uploader', 'name email')
    .sort({ createdAt: -1 });
}

/**
 * Delete a document and its associated chunks from both MongoDB and vector store.
 */
async function deleteDocument(documentId) {
  const doc = await DocumentModel.findById(documentId);
  if (!doc) {
    const error = new Error('Document not found.');
    error.statusCode = 404;
    throw error;
  }

  // Get chunk vector IDs for deletion from ChromaDB
  const chunks = await Chunk.find({ documentId });
  const vectorIds = chunks.map((c) => c.vectorId);

  // Delete from vector store
  if (vectorIds.length > 0) {
    await vectorService.deleteByIds(vectorIds);
  }

  // Delete chunks from MongoDB
  await Chunk.deleteMany({ documentId });

  // Delete document record
  await DocumentModel.findByIdAndDelete(documentId);

  return { message: 'Document and associated chunks deleted.' };
}

/**
 * Re-index a document (delete old chunks and re-process).
 */
async function reindexDocument(documentId) {
  const doc = await DocumentModel.findById(documentId);
  if (!doc) {
    const error = new Error('Document not found.');
    error.statusCode = 404;
    throw error;
  }

  // This is a simplified re-index — in production, you'd re-upload or keep the file
  doc.status = 'processing';
  doc.errorMessage = null;
  await doc.save();

  return doc;
}

export default { processDocument, listDocuments, deleteDocument, reindexDocument };
