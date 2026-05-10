const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');
const { loginLimiter } = require('../middlewares/rateLimiter');
const { loginValidation, changePasswordValidation } = require('../validators/authValidators');

router.post('/login', loginLimiter, validate(loginValidation), authController.login);
router.get('/profile', authenticate, authController.getProfile);
router.put('/change-password', authenticate, validate(changePasswordValidation), authController.changePassword);

module.exports = router;
