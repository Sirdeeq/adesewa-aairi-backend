const mongoose = require('mongoose');
const env = require('../setup/env');
const { getPool, closeDB } = require('../setup/db');
const { COLLECTION_MAPPINGS } = require('./migrateMongoToMysql');

function normalizeJson(val) {
  if (typeof val === 'string') {
    return JSON.parse(val);
  }
  return val;
}

async function verifyCollection(mapping, pool) {
  const { name, model, refField, refCol } = mapping;
  const mongoCount = await model.countDocuments();
  const [[mysqlCountRow]] = await pool.execute(`SELECT COUNT(*) AS cnt FROM ${name}`);
  const mysqlCount = mysqlCountRow.cnt;

  let missing = 0;
  let mismatches = 0;

  const docs = await model.find().lean();
  for (const doc of docs) {
    const legacyId = String(doc._id);
    const refVal = doc[refField];

    const [rows] = await pool.execute(
      `SELECT * FROM ${name} WHERE legacy_mongo_id = ? LIMIT 1`,
      [legacyId]
    );

    if (rows.length === 0) {
      missing += 1;
      console.error(`[MISSING] ${name}: Mongo _id=${legacyId} (${refVal}) not found in MySQL.`);
      continue;
    }

    const row = rows[0];
    if (row[refCol] !== refVal) {
      mismatches += 1;
      console.error(`[MISMATCH] ${name}: _id=${legacyId} reference mismatch (${refVal} != ${row[refCol]}).`);
    }

    if (name === 'aairi_applications') {
      if (row.status !== doc.status) {
        mismatches += 1;
        console.error(`[MISMATCH] ${name}: _id=${legacyId} status mismatch.`);
      }
      const mongoPayload = JSON.stringify(doc.payload || {});
      const mysqlPayload = JSON.stringify(normalizeJson(row.payload));
      if (mongoPayload !== mysqlPayload) {
        mismatches += 1;
        console.error(`[MISMATCH] ${name}: _id=${legacyId} payload mismatch.`);
      }
    }

    if (doc.createdAt) {
      const mongoTs = new Date(doc.createdAt).getTime();
      const mysqlTs = new Date(row.created_at).getTime();
      if (Math.abs(mongoTs - mysqlTs) > 1000) {
        mismatches += 1;
        console.error(`[MISMATCH] ${name}: _id=${legacyId} created_at timestamp drift.`);
      }
    }
  }

  return { name, mongoCount, mysqlCount, missing, mismatches };
}

async function main() {
  if (!env.mongoUri || env.mongoUri.includes('<cluster-host>')) {
    throw new Error('MONGODB_URI is not configured. Set MONGODB_URI in Backend/.env to verify migration.');
  }

  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
  const pool = getPool();
  await pool.execute('SELECT 1');

  let failed = false;
  try {
    for (const mapping of COLLECTION_MAPPINGS) {
      const res = await verifyCollection(mapping, pool);
      console.log(
        `${res.name}: mongo=${res.mongoCount}, mysql=${res.mysqlCount}, missing=${res.missing}, mismatches=${res.mismatches}`
      );
      if (res.mongoCount !== res.mysqlCount || res.missing > 0 || res.mismatches > 0) {
        failed = true;
      }
    }
  } finally {
    await mongoose.disconnect();
    await closeDB();
  }

  if (failed) {
    console.error('Migration verification FAILED.');
    process.exit(1);
  }
  console.log('Migration verification PASSED.');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Verification error:', err.message);
    process.exit(1);
  });
}
