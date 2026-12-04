const crypto = require('crypto');

function sha256(value) {
  if (!value) return null;
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

const hashIp = sha256;

function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

module.exports = {
  sha256,
  hashIp,
  randomToken,
};
