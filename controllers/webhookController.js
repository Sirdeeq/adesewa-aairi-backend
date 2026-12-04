const paymentService = require('../services/payments/paymentService');

async function flutterwaveWebhook(req, res, next) {
  try {
    let body = req.body;
    if (Buffer.isBuffer(body)) {
      body = JSON.parse(body.toString('utf8') || '{}');
    }
    await paymentService.handleFlutterwaveWebhook(req.headers, body);
    return res.status(200).json({ received: true });
  } catch (err) {
    if (err.statusCode === 401) {
      return res.status(401).json({ success: false, error: { code: err.code, message: err.message } });
    }
    return next(err);
  }
}

module.exports = {
  flutterwaveWebhook,
};
