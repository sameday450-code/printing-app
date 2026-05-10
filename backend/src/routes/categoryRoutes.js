const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const { createCategoryValidation, updateCategoryValidation } = require('../validators/categoryValidators');

// Public: get active categories with services (for booking portal)
router.get('/active', categoryController.getActive);

// Admin only
router.use(authenticate, authorize('ADMIN'));
router.get('/', categoryController.getAll);
router.get('/:id', categoryController.getById);
router.post('/', validate(createCategoryValidation), categoryController.create);
router.put('/:id', validate(updateCategoryValidation), categoryController.update);
router.delete('/:id', categoryController.remove);

module.exports = router;
