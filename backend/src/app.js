import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import env from './config/env.js';
import errorHandler from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import authRoutes from './routes/authRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();

// ── Security ───────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

// ── Body Parsing ───────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Rate Limiting ──────────────────────────────────
app.use('/api/', apiRateLimiter);

// ── Health Check ───────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'DocuMind AI API is running.',
    timestamp: new Date().toISOString(),
  });
});

// ── Routes ─────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/chat', chatRoutes);

// ── 404 Handler ────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

// ── Global Error Handler ───────────────────────────
app.use(errorHandler);

export default app;
