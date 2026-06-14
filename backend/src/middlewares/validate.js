const { ZodError } = require('zod');
const { ValidationError } = require('../utils/errors');

/**
 * Middleware factory untuk validasi input menggunakan Zod schema.
 * Mendukung validasi body, query, dan params.
 *
 * @param {Object} schemas - Object berisi Zod schemas
 * @param {import('zod').ZodSchema} [schemas.body] - Schema untuk request body
 * @param {import('zod').ZodSchema} [schemas.query] - Schema untuk query params
 * @param {import('zod').ZodSchema} [schemas.params] - Schema untuk URL params
 */
function validate(schemas) {
  return (req, _res, next) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const errors = err.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        next(new ValidationError('Validation error', errors));
      } else {
        next(err);
      }
    }
  };
}

module.exports = validate;
