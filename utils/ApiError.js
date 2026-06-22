/**
 * Custom error type carrying an HTTP status code.
 * Thrown by controllers/middleware and caught by the centralized
 * error handler in middleware/errorHandler.js.
 */
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details; // optional: array of field-level validation errors
  }
}

module.exports = ApiError;
