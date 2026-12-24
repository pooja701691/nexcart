const ApiError = require('../utils/ApiError');

module.exports = (...roles) => (req, res, next) => {
  if (!req.user?.role) return next(new ApiError(401, 'Authentication required.'));
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'Forbidden. Administrator permission required.'));
  }
  return next();
};
