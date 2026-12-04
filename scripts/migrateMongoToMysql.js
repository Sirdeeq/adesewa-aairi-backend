const mongoose = require('mongoose');
const env = require('../setup/env');
const { getPool, closeDB } = require('../setup/db');

const AclContactInquiry = require('../models/AclContactInquiry');
const AclAairiEoi = require('../models/AclAairiEoi');
const AairiApplication = require('../models/AairiApplication');
const AairiContactEnquiry = require('../models/AairiContactEnquiry');
const AairiInvestorInterest = require('../models/AairiInvestorInterest');
const AairiSponsorshipEnquiry = require('../models/AairiSponsorshipEnquiry');

function parseArgs(argv) {
  const dryRun = argv.includes('--dry-run');
  const batchArg = argv.find((arg) => arg.startsWith('--batch-size='));
  const batchSize = batchArg ? Math.max(1, Number(batchArg.split('=')[1]) || 100) : 100;
  return { dryRun, batchSize };
}

function toMysqlDate(val, fallback = new Date()) {
  if (!val) return fallback;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

const COLLECTION_MAPPINGS = [
  {
    name: 'acl_contact_inquiries',
    model: AclContactInquiry,
    refField: 'inquiryCode',
    refCol: 'inquiry_code',
    insertSql: `INSERT INTO acl_contact_inquiries (
      inquiry_code, full_name, email, phone_number, organization, state_or_location,
      category, message, consent_given, ip_hash, legacy_mongo_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    mapParams: (doc) => [
      doc.inquiryCode,
      doc.fullName,
      String(doc.email).trim().toLowerCase(),
      doc.phoneNumber,
      doc.organization || null,
      doc.stateOrLocation || null,
      doc.category,
      doc.message,
      doc.consentGiven ? 1 : 0,
      doc.ipHash || null,
      String(doc._id),
      toMysqlDate(doc.createdAt),
      toMysqlDate(doc.updatedAt, toMysqlDate(doc.createdAt)),
    ],
  },
  {
    name: 'acl_aairi_eoi',
    model: AclAairiEoi,
    refField: 'eoiCode',
    refCol: 'eoi_code',
    insertSql: `INSERT INTO acl_aairi_eoi (
      eoi_code, full_name, agribusiness_name, value_chain_focus, email, phone_number,
      state_or_location, ip_hash, legacy_mongo_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    mapParams: (doc) => [
      doc.eoiCode,
      doc.fullName,
      doc.agribusinessName,
      doc.valueChainFocus,
      String(doc.email).trim().toLowerCase(),
      doc.phoneNumber,
      doc.stateOrLocation,
      doc.ipHash || null,
      String(doc._id),
      toMysqlDate(doc.createdAt),
      toMysqlDate(doc.updatedAt, toMysqlDate(doc.createdAt)),
    ],
  },
  {
    name: 'aairi_applications',
    model: AairiApplication,
    refField: 'referenceNumber',
    refCol: 'reference_number',
    insertSql: `INSERT INTO aairi_applications (
      reference_number, applicant_email, enterprise_name, country_of_operation,
      primary_value_chain, capital_needed_usd, payload, status, consent_at,
      legacy_mongo_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    mapParams: (doc) => [
      doc.referenceNumber,
      String(doc.applicantEmail).trim().toLowerCase(),
      doc.enterpriseName,
      doc.countryOfOperation,
      doc.primaryValueChain,
      Number(doc.payload?.developmentAndInvestment?.capitalNeededUsd) || 0,
      JSON.stringify(doc.payload || {}),
      doc.status || 'received',
      toMysqlDate(doc.consentAt, toMysqlDate(doc.createdAt)),
      String(doc._id),
      toMysqlDate(doc.createdAt),
      toMysqlDate(doc.updatedAt, toMysqlDate(doc.createdAt)),
    ],
  },
  {
    name: 'aairi_contact_enquiries',
    model: AairiContactEnquiry,
    refField: 'enquiryCode',
    refCol: 'enquiry_code',
    insertSql: `INSERT INTO aairi_contact_enquiries (
      enquiry_code, full_name, organisation, email, category, message, ip_hash,
      legacy_mongo_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    mapParams: (doc) => [
      doc.enquiryCode,
      doc.fullName,
      doc.organisation || null,
      String(doc.email).trim().toLowerCase(),
      doc.category,
      doc.message,
      doc.ipHash || null,
      String(doc._id),
      toMysqlDate(doc.createdAt),
      toMysqlDate(doc.updatedAt, toMysqlDate(doc.createdAt)),
    ],
  },
  {
    name: 'aairi_investor_interests',
    model: AairiInvestorInterest,
    refField: 'registrationCode',
    refCol: 'registration_code',
    insertSql: `INSERT INTO aairi_investor_interests (
      registration_code, full_name, organisation, role, email, phone, investor_type,
      forum_interest, focus_value_chains, ticket_size_range, notes, consent_at,
      legacy_mongo_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    mapParams: (doc) => [
      doc.registrationCode,
      doc.fullName,
      doc.organisation,
      doc.role || null,
      String(doc.email).trim().toLowerCase(),
      doc.phone || null,
      doc.investorType,
      JSON.stringify(doc.forumInterest || []),
      JSON.stringify(doc.focusValueChains || []),
      doc.ticketSizeRange || null,
      doc.notes || null,
      toMysqlDate(doc.consentAt, toMysqlDate(doc.createdAt)),
      String(doc._id),
      toMysqlDate(doc.createdAt),
      toMysqlDate(doc.updatedAt, toMysqlDate(doc.createdAt)),
    ],
  },
  {
    name: 'aairi_sponsorship_enquiries',
    model: AairiSponsorshipEnquiry,
    refField: 'sponsorshipCode',
    refCol: 'sponsorship_code',
    insertSql: `INSERT INTO aairi_sponsorship_enquiries (
      sponsorship_code, full_name, organisation, email, focus_area, request_prospectus,
      message, ip_hash, legacy_mongo_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    mapParams: (doc) => [
      doc.sponsorshipCode,
      doc.fullName,
      doc.organisation,
      String(doc.email).trim().toLowerCase(),
      doc.focusArea,
      doc.requestProspectus !== false ? 1 : 0,
      doc.message,
      doc.ipHash || null,
      String(doc._id),
      toMysqlDate(doc.createdAt),
      toMysqlDate(doc.updatedAt, toMysqlDate(doc.createdAt)),
    ],
  },
];

async function findDuplicateRefs(model, refField) {
  return model.aggregate([
    { $group: { _id: `$${refField}`, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
  ]);
}

async function migrateCollection(mapping, pool, { dryRun, batchSize }) {
  const { name, model, refField, refCol, insertSql, mapParams } = mapping;
  const total = await model.countDocuments();
  const duplicates = await findDuplicateRefs(model, refField);

  if (duplicates.length > 0) {
    console.warn(`[WARN] ${name}: Found ${duplicates.length} duplicate reference(s) in MongoDB:`, duplicates);
  }

  let inserted = 0;
  let skipped = 0;
  let conflicts = 0;

  for (let offset = 0; offset < total; offset += batchSize) {
    const docs = await model.find().sort({ _id: 1 }).skip(offset).limit(batchSize).lean();
    for (const doc of docs) {
      const legacyId = String(doc._id);
      const refValue = doc[refField];

      const [existing] = await pool.execute(
        `SELECT id, legacy_mongo_id, ${refCol} AS ref_val FROM ${name} WHERE legacy_mongo_id = ? OR ${refCol} = ? LIMIT 1`,
        [legacyId, refValue]
      );

      if (existing.length > 0) {
        if (existing[0].legacy_mongo_id === legacyId && existing[0].ref_val === refValue) {
          skipped += 1;
        } else {
          conflicts += 1;
          console.error(`[CONFLICT] ${name}: Mongo _id=${legacyId} (${refValue}) conflicts with MySQL id=${existing[0].id}. Skipping.`);
        }
        continue;
      }

      if (dryRun) {
        inserted += 1;
        continue;
      }

      await pool.execute(insertSql, mapParams(doc));
      inserted += 1;
    }
  }

  return { name, total, inserted, skipped, conflicts };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (!env.mongoUri || env.mongoUri.includes('<cluster-host>')) {
    throw new Error('MONGODB_URI is not configured. Set MONGODB_URI in Backend/.env to migrate existing MongoDB data.');
  }

  console.log(`Starting MongoDB -> MySQL migration (dryRun=${options.dryRun}, batchSize=${options.batchSize})`);
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
  const pool = getPool();
  await pool.execute('SELECT 1');

  const summary = [];
  try {
    for (const mapping of COLLECTION_MAPPINGS) {
      const result = await migrateCollection(mapping, pool, options);
      summary.push(result);
      console.log(
        `${result.name}: source=${result.total}, ${options.dryRun ? 'would_insert' : 'inserted'}=${result.inserted}, skipped=${result.skipped}, conflicts=${result.conflicts}`
      );
    }
  } finally {
    await mongoose.disconnect();
    await closeDB();
  }

  const hasConflicts = summary.some((s) => s.conflicts > 0);
  if (hasConflicts) {
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Migration failed:', err.message);
    process.exit(1);
  });
}

module.exports = {
  COLLECTION_MAPPINGS,
};
