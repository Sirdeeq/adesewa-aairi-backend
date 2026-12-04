const test = require('node:test');
const assert = require('node:assert/strict');
const { errorHandler } = require('../../middleware/errorHandler');
const aairiApplicationRepository = require('../../repositories/aairiApplicationRepository');
const aairiController = require('../../controllers/aairiController');

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    locals: { requestId: 'req_test123' },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

test('errorHandler redacts raw SQL errors from public responses', () => {
  const res = createMockRes();
  const sqlErr = new Error("You have an error in your SQL syntax near 'SELECT * FROM users'");
  sqlErr.code = 'ER_PARSE_ERROR';

  errorHandler(sqlErr, {}, res, () => {});

  assert.equal(res.statusCode, 500);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, 'INTERNAL_ERROR');
  assert.equal(res.body.error.message, 'An unexpected server error occurred.');
  assert.equal(res.body.requestId, 'req_test123');
});

test('errorHandler returns 403 for CORS errors', () => {
  const res = createMockRes();
  const corsErr = new Error('Origin https://evil.example not allowed by CORS');

  errorHandler(corsErr, {}, res, () => {});

  assert.equal(res.statusCode, 403);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, 'CORS_FORBIDDEN');
});

test('getApplicationStatus returns 422 when email query param is missing', async () => {
  const req = { params: { referenceNumber: 'AAIRI-2026-12345' }, query: {} };
  const res = createMockRes();

  await aairiController.getApplicationStatus(req, res, () => {});

  assert.equal(res.statusCode, 422);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('getApplicationStatus returns only public status fields and never leaks payload', async () => {
  const originalFind = aairiApplicationRepository.findStatusByReferenceAndEmail;
  aairiApplicationRepository.findStatusByReferenceAndEmail = async (ref, email) => {
    assert.equal(ref, 'AAIRI-2026-12345');
    assert.equal(email, 'founder@example.com');
    return {
      referenceNumber: 'AAIRI-2026-12345',
      status: 'under_review',
      updatedAt: '2026-12-04T12:00:00.000Z',
    };
  };

  try {
    const req = {
      params: { referenceNumber: 'AAIRI-2026-12345' },
      query: { email: 'founder@example.com' },
    };
    const res = createMockRes();

    await aairiController.getApplicationStatus(req, res, () => {});

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      success: true,
      data: {
        referenceNumber: 'AAIRI-2026-12345',
        status: 'under_review',
        updatedAt: '2026-12-04T12:00:00.000Z',
      },
      requestId: 'req_test123',
    });
  } finally {
    aairiApplicationRepository.findStatusByReferenceAndEmail = originalFind;
  }
});
