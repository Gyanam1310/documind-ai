import { validationResult } from 'express-validator';

/**
 * Validation middleware.
 * Checks express-validator results and returns 400 with errors if invalid.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: errors.array().map((e) => e.msg),
    });
  }
  next();
}

export default validate;
