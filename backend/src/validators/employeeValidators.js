const { body } = require('express-validator');

const createEmployeeValidation = [
  body('name').trim().notEmpty().withMessage('Employee name is required').isLength({ max: 100 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('phone').optional().trim().isLength({ max: 20 }),
];

const updateEmployeeValidation = [
  body('name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('password').optional().isLength({ min: 8 }),
  body('phone').optional().trim().isLength({ max: 20 }),
  body('isActive').optional().isBoolean(),
];

module.exports = { createEmployeeValidation, updateEmployeeValidation };
