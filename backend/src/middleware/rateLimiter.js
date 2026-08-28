import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for the chat endpoint.
 * Controls LLM API cost by limiting requests per user.
 */
const chatRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 20, // 20 requests per minute per IP
  message: {
    success: false,
    message: 'Too many requests. Please wait a moment before trying again.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * General API rate limiter.
 */
const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minute window
  max: 100, // 100 requests per 15 minutes per IP
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export { chatRateLimiter, apiRateLimiter };
