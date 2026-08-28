import documentService from '../services/documentService.js';

/**
 * POST /api/documents — Upload and trigger indexing pipeline.
 */
async function upload(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please upload a PDF, Markdown, or text file.',
      });
    }

    const doc = await documentService.processDocument({
      filePath: req.file.path,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      uploaderId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded. Indexing in progress.',
      data: { document: doc },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/documents — List all documents with status.
 */
async function list(req, res, next) {
  try {
    const documents = await documentService.listDocuments();

    res.status(200).json({
      success: true,
      data: { documents },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/documents/:id — Delete a document and its chunks.
 */
async function remove(req, res, next) {
  try {
    const result = await documentService.deleteDocument(req.params.id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/documents/:id/reindex — Re-index a document.
 */
async function reindex(req, res, next) {
  try {
    const doc = await documentService.reindexDocument(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Re-indexing started.',
      data: { document: doc },
    });
  } catch (error) {
    next(error);
  }
}

export default { upload, list, remove, reindex };
