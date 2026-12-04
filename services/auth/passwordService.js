const argon2 = require('argon2');

const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

async function hashPassword(plain) {
  return argon2.hash(plain, ARGON2_OPTIONS);
}

async function verifyPassword(hash, plain) {
  if (!hash || !plain) return false;
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

function assertPasswordPolicy(plain) {
  if (typeof plain !== 'string' || plain.length < 12) {
    const err = new Error('Password must be at least 12 characters.');
    err.statusCode = 422;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }
}

module.exports = {
  hashPassword,
  verifyPassword,
  assertPasswordPolicy,
};
