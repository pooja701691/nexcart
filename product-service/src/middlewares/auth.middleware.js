const jwt = require('jsonwebtoken');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');

const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication required.'));
  }

  try {
    const payload = jwt.verify(header.slice(7).trim(), config.ACCESS_TOKEN_SECRET, {
      issuer: config.JWT_ISSUER,
      audience: config.JWT_AUDIENCE,
    });
    if (payload.type !== 'access' || !payload.sub || !payload.role) {
      throw new ApiError(401, 'Invalid access token payload.');
    }
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    return next();
  } catch (error) {
    return next(error instanceof ApiError ? error : new ApiError(401, 'Invalid or expired access token.'));
  }
};

module.exports = authenticate;
