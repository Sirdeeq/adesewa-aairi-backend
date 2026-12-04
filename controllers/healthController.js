const { isDbConnected } = require('../setup/db');
const { sendSuccess, sendError } = require('../utils/response');

async function getHealth(req, res) {
  const connected = await isDbConnected();
  if (!connected) {
    return sendError(res, 503, 'DB_UNAVAILABLE', 'Database is not connected.');
  }

  return sendSuccess(res, 200, {
    status: 'ok',
    database: 'connected',
    timestamp: new Date().toISOString(),
  });
}

module.exports = {
  getHealth,
};
