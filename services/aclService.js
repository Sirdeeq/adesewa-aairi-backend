const aclContactRepository = require('../repositories/aclContactRepository');
const aclEoiRepository = require('../repositories/aclEoiRepository');
const { createWithUniqueReference } = require('./referenceService');
const { hashIp } = require('../utils/codeGenerator');

async function createAclContactInquiry(data, clientIp) {
  const ipHash = hashIp(clientIp);
  return createWithUniqueReference({
    prefix: 'ACL-INQ',
    insertFn: (inquiryCode) =>
      aclContactRepository.create({
        inquiryCode,
        fullName: data.fullName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        organization: data.organization || null,
        stateOrLocation: data.stateOrLocation || null,
        category: data.category,
        message: data.message,
        consentGiven: Boolean(data.consentGiven),
        ipHash,
      }),
  });
}

async function createAclAairiEoi(data, clientIp) {
  const ipHash = hashIp(clientIp);
  return createWithUniqueReference({
    prefix: 'ACL-EOI',
    insertFn: (eoiCode) =>
      aclEoiRepository.create({
        eoiCode,
        fullName: data.fullName,
        agribusinessName: data.agribusinessName,
        valueChainFocus: data.valueChainFocus,
        email: data.email,
        phoneNumber: data.phoneNumber,
        stateOrLocation: data.stateOrLocation,
        ipHash,
      }),
  });
}

module.exports = {
  createAclContactInquiry,
  createAclAairiEoi,
};
