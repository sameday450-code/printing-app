const { body } = require('express-validator');

const generateQRCodeValidation = [
  body('name').trim().notEmpty().withMessage('QR code name is required').isLength({ max: 100 }),
  body('type').optional().isIn(['GENERAL', 'CATEGORY', 'SERVICE']).withMessage('Invalid QR code type'),
  body('categoryId').optional({ values: 'falsy' }).isUUID().withMessage('Must be a valid category ID'),
  body('serviceId').optional({ values: 'falsy' }).isUUID().withMessage('Must be a valid service ID'),
];

module.exports = { generateQRCodeValidation };
