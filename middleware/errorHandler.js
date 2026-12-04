const { sendError } = require('../utils/response');

function notFoundHandler(req, res) {
  return sendError(res, 404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found.`);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const reqId = res.locals.requestId || 'no-req-id';
  const safeDetail = err && err.code ? `${err.code}` : (err && err.message) || 'Unknown error';
  console.error(`[${reqId}] Error:`, safeDetail, err && err.sqlMessage ? err.sqlMessage : '', err && err.stack ? err.stack : '');

  if (err && err.message && err.message.includes('not allowed by CORS')) {
    return sendError(res, 403, 'CORS_FORBIDDEN', err.message);
  }

  if (err && err.statusCode) {
    return sendError(res, err.statusCode, err.code || 'REQUEST_FAILED', err.message);
  }

  return sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected server error occurred.');
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
