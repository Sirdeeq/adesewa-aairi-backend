const { sendError } = require('../utils/response');

function notFoundHandler(req, res) {
  return sendError(res, 404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found.`);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(`[${res.locals.requestId || 'no-req-id'}] Error:`, err.message);

  if (err.message && err.message.includes('not allowed by CORS')) {
    return sendError(res, 403, 'CORS_FORBIDDEN', err.message);
  }

  return sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected server error occurred.');
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
