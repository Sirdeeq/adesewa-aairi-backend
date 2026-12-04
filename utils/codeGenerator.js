const crypto = require('crypto');

function generateReferenceCode(prefix) {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(10000, 99999);
  return `${prefix}-${year}-${suffix}`;
}

function generateFinanceReference(prefix) {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${year}-${suffix}`;
}

function hashIp(ip) {
  if (!ip) return null;
  return crypto.createHash('sha256').update(String(ip)).digest('hex');
}

module.exports = {
  generateReferenceCode,
  generateFinanceReference,
  hashIp,
};
