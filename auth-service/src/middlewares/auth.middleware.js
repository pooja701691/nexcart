const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../utils/jwt');

/**
 * Stateless JWT Authentication Middleware.
 *
 * Conceptually reusable by ANY other microservice (Product, Cart, Order,
 * Warehouse, Delivery) or the API Gateway — it verifies the access token
 * signature, expiry, issuer, audience, and token type WITHOUT querying the
 * Auth Service database.
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication required. Bearer token missing.'));
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return next(new ApiError(401, 'Authentication required. Token is empty.'));
  }

  try {
    const payload = verifyAccessToken(token);

    if (payload.type !== 'access' || !payload.sub || !payload.role) {
      return next(new ApiError(401, 'Invalid access token payload.'));
    }

    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };

    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Access token has expired.'));
    }
    return next(new ApiError(401, 'Invalid access token.'));
  }
};

/**
 * Auth-Service-only middleware: confirms the authenticated user still exists
 * and is active inside blinkit_auth DB. Do NOT copy this into other services;
 * other microservices must never access the Auth database directly.
 */
const ensureActiveAccount = asyncHandler(async (req, res, next) => {
  if (!req.user?.id) {
    throw new ApiError(401, 'Authentication required.');
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  if (!user) {
    throw new ApiError(401, 'Account not found.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account is deactivated. Please contact support.');
  }

  // Always reflect latest role from Auth DB inside Auth Service itself
  req.user = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  return next();
});

module.exports = {
  authenticate,
  ensureActiveAccount,
};
