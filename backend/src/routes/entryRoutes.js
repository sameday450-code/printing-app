const express = require('express');
const router = express.Router();
const entryController = require('../controllers/entryController');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const { createEntryValidation } = require('../validators/entryValidators');

// Employee: create entry and view own entries
router.post('/', authenticate, authorize('EMPLOYEE'), validate(createEntryValidation), entryController.create);
router.get('/my', authenticate, authorize('EMPLOYEE'), entryController.getMyEntries);

// Admin: view all entries
router.get('/', authenticate, authorize('ADMIN'), entryController.getAll);
router.get('/:id', authenticate, authorize('ADMIN', 'EMPLOYEE'), entryController.getById);

module.exports = router;
