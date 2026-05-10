const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const {
  createServiceValidation,
  updateServiceValidation,
  qualityOptionValidation,
  updateQualityOptionValidation,
  sizeOptionValidation,
  updateSizeOptionValidation,
} = require('../validators/serviceValidators');

// Admin only
router.use(authenticate, authorize('ADMIN'));
router.get('/', serviceController.getAll);
router.get('/:id', serviceController.getById);
router.post('/', validate(createServiceValidation), serviceController.create);
router.put('/:id', validate(updateServiceValidation), serviceController.update);
router.delete('/:id', serviceController.remove);

// Quality options
router.post('/:id/qualities', validate(qualityOptionValidation), serviceController.addQuality);
router.put('/:id/qualities/:qualityId', validate(updateQualityOptionValidation), serviceController.updateQuality);
router.delete('/:id/qualities/:qualityId', serviceController.deleteQuality);

// Size options
router.post('/:id/sizes', validate(sizeOptionValidation), serviceController.addSize);
router.put('/:id/sizes/:sizeId', validate(updateSizeOptionValidation), serviceController.updateSize);
router.delete('/:id/sizes/:sizeId', serviceController.deleteSize);

module.exports = router;
