const env = require('../setup/env');
const { sendError } = require('../utils/response');

function adminOrigin(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }

  const origin = req.get('origin');
  if (!origin) {
    if (env.nodeEnv === 'development') return next();
    return sendError(res, 403, 'CSRF_FORBIDDEN', 'Missing request origin.');
  }

  if (env.allowedOrigins.includes(origin) || env.nodeEnv === 'development') {
    return next();
  }

  return sendError(res, 403, 'CSRF_FORBIDDEN', 'Origin is not allowed.');
}

module.exports = adminOrigin;
