const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword, assertPasswordPolicy } = require('../../services/auth/passwordService');
const authorize = require('../../middleware/authorize');

test('argon2id hashes and verifies passwords', async () => {
  const hash = await hashPassword('correct-horse-battery-staple');
  assert.equal(hash.startsWith('$argon2id$'), true);
  assert.equal(await verifyPassword(hash, 'correct-horse-battery-staple'), true);
  assert.equal(await verifyPassword(hash, 'wrong-password-value'), false);
});

test('password policy rejects short secrets', () => {
  assert.throws(() => assertPasswordPolicy('short'), /12 characters/);
});

test('authorize middleware blocks missing permissions', () => {
  const mw = authorize('users.manage');
  const req = { admin: { permissions: ['applications.read'] } };
  let status;
  const res = {
    status(code) {
      status = code;
      return this;
    },
    json() {
      return this;
    },
    locals: { requestId: 'test' },
  };
  let nextCalled = false;
  mw(req, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(status, 403);
});

test('authorize middleware allows matching permissions', () => {
  const mw = authorize('users.manage');
  const req = { admin: { permissions: ['users.manage'] } };
  let nextCalled = false;
  mw(req, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
});
