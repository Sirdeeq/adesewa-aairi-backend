const AclContactInquiry = require('../models/AclContactInquiry');
const AclAairiEoi = require('../models/AclAairiEoi');
const { sendSuccess } = require('../utils/response');
const { generateReferenceCode, hashIp } = require('../utils/codeGenerator');

async function submitAclContact(req, res, next) {
  try {
    const {
      fullName,
      email,
      phoneNumber,
      organization = null,
      stateOrLocation = null,
      category,
      message,
      consentGiven,
    } = req.validatedBody;

    const inquiryCode = generateReferenceCode('ACL-INQ');
    const ipHash = hashIp(req.ip);

    const doc = await AclContactInquiry.create({
      inquiryCode,
      fullName,
      email,
      phoneNumber,
      organization: organization || null,
      stateOrLocation: stateOrLocation || null,
      category,
      message,
      consentGiven: Boolean(consentGiven),
      ipHash,
    });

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
    const {
      fullName,
      agribusinessName,
      valueChainFocus,
      email,
      phoneNumber,
      stateOrLocation,
    } = req.validatedBody;

    const eoiCode = generateReferenceCode('ACL-EOI');
    const ipHash = hashIp(req.ip);

    const doc = await AclAairiEoi.create({
      eoiCode,
      fullName,
      agribusinessName,
      valueChainFocus,
      email,
      phoneNumber,
      stateOrLocation,
      ipHash,
    });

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
