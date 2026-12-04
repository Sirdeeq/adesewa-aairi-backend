const aclService = require('../services/aclService');
const { sendSuccess } = require('../utils/response');

async function submitAclContact(req, res, next) {
  try {
    const doc = await aclService.createAclContactInquiry(req.validatedBody, req.ip);
    return sendSuccess(res, 201, {
      inquiryId: doc.inquiryCode,
      receivedAt: doc.createdAt.toISOString(),
    });
  } catch (err) {
    return next(err);
  }
}

async function submitAclAairiEoi(req, res, next) {
  try {
    const doc = await aclService.createAclAairiEoi(req.validatedBody, req.ip);
    return sendSuccess(res, 201, {
      eoiId: doc.eoiCode,
      receivedAt: doc.createdAt.toISOString(),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  submitAclContact,
  submitAclAairiEoi,
};
