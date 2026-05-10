const { body } = require('express-validator');

const createEntryValidation = [
  body('serviceId').isUUID().withMessage('Valid service is required'),
  body('qualityId').isUUID().withMessage('Valid quality option is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
];

module.exports = { createEntryValidation };
