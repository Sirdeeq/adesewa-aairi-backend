const nodemailer = require('nodemailer');
const env = require('../setup/env');

function isConfigured() {
  return Boolean(env.mail.host && env.mail.from);
}

function transporter() {
  if (!isConfigured()) return null;
  return nodemailer.createTransport({
    host: env.mail.host,
    port: env.mail.port,
    secure: env.mail.port === 465,
    auth: env.mail.user ? { user: env.mail.user, pass: env.mail.pass } : undefined,
  });
}

async function sendMail({ to, subject, text, replyTo }) {
  const transport = transporter();
  if (!transport) {
    const err = new Error('Outbound email is not configured. Set SMTP_HOST and MAIL_FROM.');
    err.statusCode = 503;
    err.code = 'MAIL_NOT_CONFIGURED';
    throw err;
  }
  await transport.sendMail({
    from: env.mail.from,
    to,
    subject,
    text,
    replyTo: replyTo || env.mail.from,
  });
}

module.exports = {
  isConfigured,
  sendMail,
};
