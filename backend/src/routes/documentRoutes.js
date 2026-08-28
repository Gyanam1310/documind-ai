import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import documentController from '../controllers/documentController.js';
import { auth } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: path.resolve(__dirname, '../../uploads'),
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'text/plain',
    'text/markdown',
    'application/octet-stream', // .md files sometimes come as this
  ];
  const allowedExts = ['.pdf', '.txt', '.md'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(file.mimetype) || allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Unsupported file type. Please upload PDF, Markdown (.md), or plain text (.txt) files.'
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

const router = Router();

// All document routes require authentication
router.use(auth);

// POST /api/documents — Upload a document
router.post('/', upload.single('file'), documentController.upload);

// GET /api/documents — List all documents
router.get('/', documentController.list);

// DELETE /api/documents/:id — Delete a document
router.delete('/:id', documentController.remove);

// POST /api/documents/:id/reindex — Re-index a document
router.post('/:id/reindex', documentController.reindex);

export default router;
