const rateLimit = require('express-rate-limit');
const { sendError } = require('../utils/response');

const createLimiter = ({ windowMs, max, message }) => {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
      return sendError(res, 429, message);
    },
  });
};

// Strict rate limit for registration to prevent spam accounts
const registerLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: 'Too many registration attempts from this IP. Please try again after 15 minutes.',
});

// Strict rate limit for login to slow down brute-force attacks
const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: 'Too many login attempts from this IP. Please try again after 15 minutes.',
});

// Moderate rate limit for refresh token rotation
const refreshLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  message: 'Too many token refresh requests. Please try again later.',
});

module.exports = {
  registerLimiter,
  loginLimiter,
  refreshLimiter,
};
