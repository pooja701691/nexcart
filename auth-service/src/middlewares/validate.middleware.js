const ApiError = require('../utils/ApiError');

/**
 * Zod Request Validation Middleware.
 * Validates body, params, and query cleanly (Express 5 safe — does not reassign
 * read-only req.query getter directly).
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));

      return next(new ApiError(400, 'Validation failed.', formattedErrors));
    }

    if (source === 'query') {
      req.validatedQuery = result.data;
    } else {
      req[source] = result.data;
    }

    return next();
  };
};

module.exports = validate;
