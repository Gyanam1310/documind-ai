import { Router } from 'express';
import { body } from 'express-validator';
import authController from '../controllers/authController.js';
import { auth } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required.')
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be 2–50 characters.'),
    body('email')
      .trim()
      .isEmail()
      .withMessage('Please enter a valid email.')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters.'),
    validate,
  ],
  authController.register
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('Please enter a valid email.')
      .normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
    validate,
  ],
  authController.login
);

// GET /api/auth/me (protected)
router.get('/me', auth, authController.getMe);

export default router;
