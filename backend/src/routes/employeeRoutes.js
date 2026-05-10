const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const { createEmployeeValidation, updateEmployeeValidation } = require('../validators/employeeValidators');

// Admin only
router.use(authenticate, authorize('ADMIN'));
router.get('/', employeeController.getAll);
router.get('/:id', employeeController.getById);
router.post('/', validate(createEmployeeValidation), employeeController.create);
router.put('/:id', validate(updateEmployeeValidation), employeeController.update);
router.delete('/:id', employeeController.remove);

module.exports = router;
