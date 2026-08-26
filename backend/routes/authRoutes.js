const express = require('express');
const { register, login, getMe, logout } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const { validate, schemas } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', authLimiter, validate(schemas.authRegister), register);
router.post('/login', authLimiter, validate(schemas.authLogin), login);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;
