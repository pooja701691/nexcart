const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const { sendError } = require('../utils/response');

const notFoundHandler = (req, res, next) => {
  return next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const handlePrismaError = (error) => {
  switch (error.code) {
    case 'P2002': {
      const fields = Array.isArray(error.meta?.target)
        ? error.meta.target.join(', ')
        : 'field';
      return new ApiError(409, `A record with this ${fields} already exists.`);
    }
    case 'P2025':
      return new ApiError(404, 'Requested record was not found.');
    case 'P2023':
      return new ApiError(400, 'Invalid identifier format.');
    case 'P2003':
      return new ApiError(400, 'Referenced record does not exist.');
    default:
      return null;
  }
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';
  let details = err.details || null;

  // Handle malformed JSON request bodies
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload.';
    details = null;
  }

  // Handle Prisma known request errors
  if (err.code && typeof err.code === 'string' && err.code.startsWith('P')) {
    const prismaError = handlePrismaError(err);
    if (prismaError) {
      statusCode = prismaError.statusCode;
      message = prismaError.message;
      details = null;
    }
  }

  // Handle unexpected JWT errors
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired.';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token.';
  }

  // Handle unexpected Zod errors
  if (err.name === 'ZodError') {
    statusCode = 400;
    message = 'Validation failed.';
    details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
  }

  // Log unexpected errors on server
  if (statusCode >= 500) {
    console.error('[ERROR]', err);
    if (config.isProduction) {
      message = 'Internal server error.';
      details = null;
    }
  }

  if (!config.isProduction && statusCode >= 500 && err.stack) {
    details = { stack: err.stack };
  }

  return sendError(res, statusCode, message, details);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
