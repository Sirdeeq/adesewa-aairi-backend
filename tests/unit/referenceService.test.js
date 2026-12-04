const test = require('node:test');
const assert = require('node:assert/strict');
const { createWithUniqueReference } = require('../../services/referenceService');

test('createWithUniqueReference retries on ER_DUP_ENTRY and succeeds', async () => {
  let attempts = 0;
  const seenCodes = [];

  const result = await createWithUniqueReference({
    prefix: 'AAIRI',
    maxAttempts: 5,
    insertFn: async (code) => {
      attempts += 1;
      seenCodes.push(code);
      if (attempts < 3) {
        const err = new Error('Duplicate entry');
        err.code = 'ER_DUP_ENTRY';
        err.errno = 1062;
        throw err;
      }
      return { referenceNumber: code };
    },
  });

  assert.equal(attempts, 3);
  assert.match(result.referenceNumber, /^AAIRI-\d{4}-\d{5}$/);
  assert.equal(seenCodes.length, 3);
});

test('createWithUniqueReference throws after maxAttempts on repeated duplicates', async () => {
  let attempts = 0;

  await assert.rejects(
    () =>
      createWithUniqueReference({
        prefix: 'ENQ',
        maxAttempts: 3,
        insertFn: async () => {
          attempts += 1;
          const err = new Error('Duplicate entry');
          err.code = 'ER_DUP_ENTRY';
          throw err;
        },
      }),
    (err) => err.code === 'ER_DUP_ENTRY'
  );

  assert.equal(attempts, 3);
});

test('createWithUniqueReference does not retry non-duplicate errors', async () => {
  let attempts = 0;

  await assert.rejects(
    () =>
      createWithUniqueReference({
        prefix: 'SPN',
        maxAttempts: 5,
        insertFn: async () => {
          attempts += 1;
          const err = new Error('Connection lost');
          err.code = 'PROTOCOL_CONNECTION_LOST';
          throw err;
        },
      }),
    (err) => err.code === 'PROTOCOL_CONNECTION_LOST'
  );

  assert.equal(attempts, 1);
});
