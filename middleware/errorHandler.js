const ApiError = require("../utils/ApiError");

/**
 * Catches any request that didn't match a defined route.
 * Must be registered AFTER all route handlers.
 */
function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized error handler. Every thrown ApiError (or unexpected error)
 * eventually lands here via next(err), keeping error formatting
 * consistent across the whole API.
 *
 * Must be registered LAST, after all other middleware/routes.
 */
// eslint-disable-next-line no-unused-vars
function globalErrorHandler(err, req, res, next) {
  const isApiError = err instanceof ApiError;
  const statusCode = isApiError ? err.statusCode : 500;
  const message = isApiError ? err.message : "Internal Server Error";

  if (!isApiError) {
    // Log unexpected errors server-side for debugging; never leak stack traces to clients.
    console.error("[Unhandled Error]", err);
  }

  const body = {
    success: false,
    message,
  };

  if (isApiError && err.details) {
    body.errors = err.details;
  }

  if (process.env.NODE_ENV === "development" && !isApiError) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
}

module.exports = { notFoundHandler, globalErrorHandler };
