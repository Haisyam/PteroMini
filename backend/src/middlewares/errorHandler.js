const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Global error handler middleware.
 * Production: tidak menampilkan stack trace, path, atau detail internal.
 * Development: menampilkan detail lengkap untuk debugging.
 */
function errorHandler(err, req, res, _next) {
  // Default status code
  const statusCode = err.statusCode || 500;
  const isProduction = config.NODE_ENV === 'production';

  // Log error ke server (selalu)
  if (statusCode >= 500) {
    logger.error({ err, method: req.method, url: req.originalUrl }, 'Internal server error');
  } else {
    logger.warn({ err: err.message, method: req.method, url: req.originalUrl }, 'Client error');
  }

  // Response ke client
  const response = {
    success: false,
    message: isProduction && statusCode >= 500
      ? 'Internal server error'
      : err.message || 'Internal server error',
  };

  // Tambahkan validation errors jika ada
  if (err.errors && Array.isArray(err.errors)) {
    response.errors = err.errors;
  }

  // Tambahkan stack trace hanya di development
  if (!isProduction && statusCode >= 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
