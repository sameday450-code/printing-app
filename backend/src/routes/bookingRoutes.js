const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const { bookingLimiter } = require('../middlewares/rateLimiter');
const { createBookingValidation, updateBookingStatusValidation } = require('../validators/bookingValidators');

// Public: create booking (from booking portal)
router.post('/', bookingLimiter, validate(createBookingValidation), bookingController.create);

// Admin only
router.use(authenticate, authorize('ADMIN'));
router.get('/', bookingController.getAll);
router.get('/upcoming', bookingController.getUpcoming);
router.get('/:id', bookingController.getById);
router.patch('/:id/status', validate(updateBookingStatusValidation), bookingController.updateStatus);

module.exports = router;
