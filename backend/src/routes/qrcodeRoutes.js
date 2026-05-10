const express = require('express');
const router = express.Router();
const qrcodeController = require('../controllers/qrcodeController');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const { generateQRCodeValidation } = require('../validators/qrcodeValidators');

// Public: track scan
router.post('/:id/scan', qrcodeController.trackScan);

// Admin only
router.use(authenticate, authorize('ADMIN'));
router.get('/', qrcodeController.getAll);
router.get('/:id', qrcodeController.getById);
router.post('/', validate(generateQRCodeValidation), qrcodeController.generate);
router.delete('/:id', qrcodeController.remove);

module.exports = router;
