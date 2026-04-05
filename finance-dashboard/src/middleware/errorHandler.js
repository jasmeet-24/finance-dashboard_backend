const { AppError, ValidationError } = require('../utils/errors');
const { sendError } = require('../utils/response');

function errorHandler(err, req, res, next) {
  const isProduction = process.env.NODE_ENV === 'production';

  if (err instanceof ValidationError) {
    if (!isProduction) {
      console.error(err.message);
    }

    return sendError(res, err.message, 400, err.details);
  }

  if (err instanceof AppError && err.isOperational) {
    if (!isProduction) {
      console.error(err.message);
    }

    return sendError(res, err.message, err.statusCode);
  }

  if (err && err.name === 'CastError') {
    if (!isProduction) {
      console.error(err.message);
    }

    return sendError(res, 'Invalid ID format', 400);
  }

  if (err && err.code === 11000) {
    if (!isProduction) {
      console.error(err.message);
    }

    return sendError(res, 'A record with this value already exists', 409);
  }

  if (!isProduction) {
    console.error(err.message);
    console.error(err.stack);
  }

  return sendError(res, 'An unexpected error occurred.', 500);
}

module.exports = errorHandler;
