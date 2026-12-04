const adminAuditRepository = require('../../repositories/admin/adminAuditRepository');
const { sendSuccess } = require('../../utils/response');

async function listAuditLogs(req, res, next) {
  try {
    const result = await adminAuditRepository.list({
      page: req.query.page,
      pageSize: req.query.pageSize,
      action: req.query.action,
      actorId: req.query.actorId,
    });
    return sendSuccess(res, 200, result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listAuditLogs,
};
