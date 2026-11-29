const { isDbConnected } = require('../setup/db');
const { sendSuccess, sendError } = require('../utils/response');

async function getHealth(req, res) {
  if (!isDbConnected()) {
    return sendError(res, 503, 'DB_UNAVAILABLE', 'MongoDB is not connected.');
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
