const express = require('express');
const authController = require('../controllers/auth.controller');
const { authenticate, ensureActiveAccount } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const {
  registerLimiter,
  loginLimiter,
  refreshLimiter,
} = require('../middlewares/rateLimit.middleware');
const validate = require('../middlewares/validate.middleware');
const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  logoutSchema,
  changePasswordSchema,
  userIdParamSchema,
  updateUserStatusSchema,
} = require('../validators/auth.validator');

const router = express.Router();

// Public Auth Routes
router.post('/register', registerLimiter, validate(registerSchema), authController.register);
router.post('/login', loginLimiter, validate(loginSchema), authController.login);
router.post('/refresh', refreshLimiter, validate(refreshTokenSchema), authController.refresh);
router.post('/logout', validate(logoutSchema), authController.logout);

// Protected Auth Routes
router.get('/me', authenticate, ensureActiveAccount, authController.getMe);
router.patch(
  '/change-password',
  authenticate,
  ensureActiveAccount,
  validate(changePasswordSchema),
  authController.changePassword
);

// Admin-Only Account Activation / Deactivation Route
router.patch(
  '/users/:id/status',
  authenticate,
  ensureActiveAccount,
  authorize('ADMIN'),
  validate(userIdParamSchema, 'params'),
  validate(updateUserStatusSchema),
  authController.updateAccountStatus
);

module.exports = router;
