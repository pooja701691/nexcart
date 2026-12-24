const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const { sendError } = require('../utils/response');

const notFoundHandler = (req, res, next) =>
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';
  const details = err.details || null;

  if (err instanceof SyntaxError && err.status === 400) {
    statusCode = 400;
    message = 'Invalid JSON payload.';
  }
  if (err.code?.startsWith('P')) {
    if (err.code === 'P2002') {
      statusCode = 409;
      message = 'A record with this unique value already exists.';
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'Requested record was not found.';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Referenced record does not exist.';
    }
  }
  if (statusCode >= 500) {
    console.error('[ERROR]', err);
    if (config.isProduction) message = 'Internal server error.';
  }
  return sendError(res, statusCode, message, details);
};

module.exports = { notFoundHandler, errorHandler };
