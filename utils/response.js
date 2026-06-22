/**
 * Standard success-response envelope used across every endpoint:
 * { success: true, message, data }
 */
function sendSuccess(res, { statusCode = 200, message = "Success", data = null } = {}) {
  const body = { success: true, message };
  // Only include "data" when there's something meaningful to return,
  // keeps 204-style responses clean.
  if (data !== null) body.data = data;
  return res.status(statusCode).json(body);
}

module.exports = { sendSuccess };
