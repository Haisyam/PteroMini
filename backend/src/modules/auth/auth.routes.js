const { Router } = require('express');
const authController = require('./auth.controller');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const { loginLimiter } = require('../../middlewares/rateLimit');
const { loginSchema } = require('./auth.schema');

const router = Router();

// POST /api/v1/auth/login - Login (rate limited, public)
router.post(
  '/login',
  loginLimiter,
  validate({ body: loginSchema }),
  authController.login
);

// POST /api/v1/auth/logout - Logout (protected)
router.post('/logout', auth, authController.logout);

// GET /api/v1/auth/me - Info user saat ini (protected)
router.get('/me', auth, authController.me);

module.exports = router;
