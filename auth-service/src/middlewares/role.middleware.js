const ApiError = require('../utils/ApiError');

/**
 * Role-Based Authorization Middleware (RBAC).
 * Must be placed AFTER `authenticate` middleware.
 *
 * Usage:
 *   router.patch('/users/:id/status', authenticate, authorize('ADMIN'), controller)
 *   router.get('/orders', authenticate, authorize('ADMIN', 'WAREHOUSE_MANAGER', 'PICKER'), controller)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'Forbidden. You do not have permission to perform this action.')
      );
    }

    return next();
  };
};

module.exports = {
  authorize,
};
