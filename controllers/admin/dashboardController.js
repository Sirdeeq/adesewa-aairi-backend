const dashboardService = require('../../services/dashboardService');
const { sendSuccess } = require('../../utils/response');

async function overview(req, res, next) {
  try {
    const data = await dashboardService.overview(req.admin, req.query);
    return sendSuccess(res, 200, data);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  overview,
};
