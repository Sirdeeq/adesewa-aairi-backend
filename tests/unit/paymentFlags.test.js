const test = require('node:test');
const assert = require('node:assert/strict');
const env = require('../../setup/env');
const paymentService = require('../../services/payments/paymentService');
const flutterwaveService = require('../../services/payments/flutterwaveService');
const { generateFinanceReference } = require('../../utils/codeGenerator');

test('invoice access is refused when PAYMENTS_ENABLED is false', async () => {
  const original = env.payments.enabled;
  env.payments.enabled = false;
  try {
    await paymentService.getInvoiceForToken('a'.repeat(64));
    assert.fail('expected PAYMENTS_DISABLED');
  } catch (err) {
    assert.equal(err.code, 'PAYMENTS_DISABLED');
    assert.equal(err.statusCode, 503);
  } finally {
    env.payments.enabled = original;
  }
});

test('Flutterwave v3 webhook hash is compared as the secret, not a computed HMAC', () => {
  const original = env.payments.flutterwaveWebhookSecret;
  env.payments.flutterwaveWebhookSecret = 'sandbox-hash';
  try {
    assert.equal(flutterwaveService.isValidV3Webhook('sandbox-hash'), true);
    assert.equal(flutterwaveService.isValidV3Webhook('wrong'), false);
  } finally {
    env.payments.flutterwaveWebhookSecret = original;
  }
});

test('finance references are prefix-year-hex and not sequential invoice numbers', () => {
  const value = generateFinanceReference('AAIRI-INV');
  assert.match(value, /^AAIRI-INV-\d{4}-[A-F0-9]{8}$/);
});
