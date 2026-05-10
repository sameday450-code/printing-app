const { body } = require('express-validator');

const createBookingValidation = [
  body('customerName').trim().notEmpty().withMessage('Full name is required').isLength({ max: 100 }),
  body('customerPhone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .isLength({ min: 7, max: 20 })
    .withMessage('Phone number must be between 7-20 characters'),
  body('customerEmail').optional({ values: 'falsy' }).isEmail().withMessage('Must be a valid email').normalizeEmail(),
  body('categoryId').isUUID().withMessage('Valid category is required'),
  body('serviceId').isUUID().withMessage('Valid service is required'),
  body('qualityId').optional({ values: 'falsy' }).isUUID().withMessage('Must be a valid quality option'),
  body('sizeId').optional({ values: 'falsy' }).isUUID().withMessage('Must be a valid size option'),
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('unitPrice')
    .notEmpty().withMessage('Unit price is required')
    .isFloat({ min: 0 }).withMessage('Unit price must be a positive number'),
  body('totalAmount')
    .notEmpty().withMessage('Total amount is required')
    .isFloat({ min: 0 }).withMessage('Total amount must be a positive number'),
  body('preferredDate').isISO8601().withMessage('Valid date is required'),
  body('preferredTime').trim().notEmpty().withMessage('Preferred time is required'),
  body('additionalNotes').optional().trim().isLength({ max: 1000 }),
  body('qrCodeId').optional({ values: 'falsy' }).isUUID(),
];

const updateBookingStatusValidation = [
  body('status')
    .isIn(['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'])
    .withMessage('Invalid booking status'),
];

module.exports = { createBookingValidation, updateBookingStatusValidation };
