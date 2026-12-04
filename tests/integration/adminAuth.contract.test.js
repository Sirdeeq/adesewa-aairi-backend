const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../../server');
const db = require('../../setup/db');

function requestJson(server, method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const payload = body !== undefined ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: raw ? JSON.parse(raw) : null,
          });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('admin auth contract: unauthenticated me and invalid login', async () => {
  const server = app.listen(0);
  try {
    const meRes = await requestJson(server, 'GET', '/api/v1/admin/auth/me');
    assert.equal(meRes.status, 401);
    assert.equal(meRes.body.success, false);
    assert.equal(meRes.body.error.code, 'UNAUTHENTICATED');

    const loginRes = await requestJson(server, 'POST', '/api/v1/admin/auth/login', {
      email: 'nobody@example.com',
      password: 'definitely-not-valid',
    });
    assert.ok([401, 500].includes(loginRes.status));
    if (loginRes.status === 401) {
      assert.equal(loginRes.body.error.code, 'INVALID_CREDENTIALS');
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await db.closeDB();
  }
});
