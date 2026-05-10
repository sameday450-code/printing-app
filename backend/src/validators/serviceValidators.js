const { body } = require('express-validator');

const createServiceValidation = [
  body('name').trim().notEmpty().withMessage('Service name is required').isLength({ max: 100 }),
  body('categoryId').isUUID().withMessage('Valid category ID is required'),
  body('basePrice')
    .notEmpty().withMessage('Base price is required')
    .isFloat({ min: 0 }).withMessage('Base price must be a positive number'),
  body('description').optional().trim().isLength({ max: 500 }),
  body('sortOrder').optional().isInt({ min: 0 }),
];

const updateServiceValidation = [
  body('name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('categoryId').optional().isUUID(),
  body('basePrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Base price must be a positive number'),
  body('description').optional().trim().isLength({ max: 500 }),
  body('sortOrder').optional().isInt({ min: 0 }),
  body('isActive').optional().isBoolean(),
];

const qualityOptionValidation = [
  body('name').trim().notEmpty().withMessage('Quality name is required').isLength({ max: 100 }),
  body('unitPrice').isFloat({ min: 0 }).withMessage('Unit price must be a positive number'),
  body('sortOrder').optional().isInt({ min: 0 }),
];

const updateQualityOptionValidation = [
  body('name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('unitPrice').optional().isFloat({ min: 0 }),
  body('isActive').optional().isBoolean(),
  body('sortOrder').optional().isInt({ min: 0 }),
];

const sizeOptionValidation = [
  body('name').trim().notEmpty().withMessage('Size name is required').isLength({ max: 100 }),
  body('sortOrder').optional().isInt({ min: 0 }),
];

const updateSizeOptionValidation = [
  body('name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('isActive').optional().isBoolean(),
  body('sortOrder').optional().isInt({ min: 0 }),
];

module.exports = {
  createServiceValidation,
  updateServiceValidation,
  qualityOptionValidation,
  updateQualityOptionValidation,
  sizeOptionValidation,
  updateSizeOptionValidation,
};
