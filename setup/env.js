const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const env = {
  port: Number(process.env.PORT) || 8080,
  nodeEnv: process.env.NODE_ENV || 'development',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:5174,http://localhost:5175')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'acl_aairi_db',
    connectionLimit: Math.max(1, Number(process.env.DB_CONNECTION_LIMIT) || 10),
    ssl: String(process.env.DB_SSL || 'false').toLowerCase() === 'true',
  },
  mongoUri: process.env.MONGODB_URI || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || '',
  cookieDomain: process.env.COOKIE_DOMAIN || '',
  accessTokenTtl: process.env.JWT_ACCESS_TTL || '15m',
  accessTokenTtlMs: Number(process.env.JWT_ACCESS_TTL_MS) || 15 * 60 * 1000,
  refreshTokenTtlMs: Number(process.env.JWT_REFRESH_TTL_MS) || 7 * 24 * 60 * 60 * 1000,
  payments: {
    enabled: String(process.env.PAYMENTS_ENABLED || 'false').toLowerCase() === 'true',
    flutterwaveEnabled: String(process.env.FLUTTERWAVE_ENABLED || 'false').toLowerCase() === 'true',
    bankTransferEnabled: String(process.env.BANK_TRANSFER_ENABLED || 'false').toLowerCase() === 'true',
    flutterwaveSecretKey: process.env.FLUTTERWAVE_SECRET_KEY || '',
    flutterwaveWebhookSecret: process.env.FLUTTERWAVE_WEBHOOK_SECRET || '',
    flutterwaveBaseUrl: process.env.FLUTTERWAVE_BASE_URL || 'https://api.flutterwave.com',
    publicSiteUrl: (process.env.AAIRI_PUBLIC_URL || 'http://localhost:5173').replace(/\/+$/, ''),
    maxUploadMb: Math.max(1, Number(process.env.PAYMENT_MAX_UPLOAD_MB) || 5),
    uploadDir: process.env.PAYMENT_UPLOAD_DIR || '',
  },
  cms: {
    storageProvider: (process.env.CMS_STORAGE_PROVIDER || 'local').toLowerCase(),
    localDir: process.env.CMS_LOCAL_DIR || path.resolve(__dirname, '../uploads/cms'),
    publicBaseUrl: process.env.CMS_PUBLIC_BASE_URL || '',
    maxUploadBytes: Math.max(1, Number(process.env.CMS_MAX_UPLOAD_MB) || 15) * 1024 * 1024,
    jobSecret: process.env.CMS_JOB_SECRET || '',
    s3: {
      region: process.env.CMS_S3_REGION || 'auto',
      endpoint: process.env.CMS_S3_ENDPOINT || '',
      bucket: process.env.CMS_S3_BUCKET || '',
      accessKeyId: process.env.CMS_S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.CMS_S3_SECRET_ACCESS_KEY || '',
    },
  },
};

function validateAuthEnv() {
  if (env.nodeEnv === 'production' && !env.jwtAccessSecret) {
    throw new Error('Missing required environment variable: JWT_ACCESS_SECRET');
  }
  if (!env.jwtAccessSecret) {
    env.jwtAccessSecret = 'dev-only-change-me-aairi-admin-access';
  }
}

function validateDbEnv() {
  const missing = [];
  if (!env.db.host) missing.push('DB_HOST');
  if (!env.db.user) missing.push('DB_USER');
  if (!env.db.database) missing.push('DB_NAME');
  if (env.nodeEnv === 'production' && !env.db.password) {
    missing.push('DB_PASSWORD');
  }

  if (missing.length > 0) {
    throw new Error(`Missing required database environment variable(s): ${missing.join(', ')}`);
  }
}

env.validateDbEnv = validateDbEnv;
env.validateAuthEnv = validateAuthEnv;

module.exports = env;
