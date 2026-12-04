const jwt = require('jsonwebtoken');
const env = require('../../setup/env');

function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId), typ: 'access' }, env.jwtAccessSecret, {
    expiresIn: env.accessTokenTtl,
    issuer: 'aairi-admin',
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret, { issuer: 'aairi-admin' });
}

module.exports = {
  signAccessToken,
  verifyAccessToken,
};
