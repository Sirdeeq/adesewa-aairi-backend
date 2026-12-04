const { generateReferenceCode } = require('../utils/codeGenerator');

const DEFAULT_MAX_ATTEMPTS = 5;

async function createWithUniqueReference({ prefix, maxAttempts = DEFAULT_MAX_ATTEMPTS, insertFn }) {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const referenceCode = generateReferenceCode(prefix);
    try {
      return await insertFn(referenceCode);
    } catch (err) {
      const isDuplicate = err && (err.code === 'ER_DUP_ENTRY' || err.errno === 1062);
      if (!isDuplicate || attempt >= maxAttempts) {
        throw err;
      }
    }
  }

  throw new Error(`Failed to generate unique reference code for prefix ${prefix}`);
}

module.exports = {
  createWithUniqueReference,
};
