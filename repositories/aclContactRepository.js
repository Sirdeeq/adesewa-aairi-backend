const { execute } = require('../setup/db');

async function create({
  inquiryCode,
  fullName,
  email,
  phoneNumber,
  organization = null,
  stateOrLocation = null,
  category,
  message,
  consentGiven = true,
  ipHash = null,
  legacyMongoId = null,
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const [result] = await execute(
    `INSERT INTO acl_contact_inquiries (
      inquiry_code, full_name, email, phone_number, organization,
      state_or_location, category, message, consent_given, ip_hash, legacy_mongo_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      inquiryCode,
      fullName,
      normalizedEmail,
      phoneNumber,
      organization || null,
      stateOrLocation || null,
      category,
      message,
      consentGiven ? 1 : 0,
      ipHash || null,
      legacyMongoId || null,
    ]
  );

  const [rows] = await execute(
    'SELECT id, inquiry_code, created_at FROM acl_contact_inquiries WHERE id = ? LIMIT 1',
    [result.insertId]
  );

  const row = rows[0];
  return {
    id: row.id,
    inquiryCode: row.inquiry_code,
    createdAt: new Date(row.created_at),
  };
}

module.exports = {
  create,
};
