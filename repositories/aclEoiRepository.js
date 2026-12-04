const { execute } = require('../setup/db');

async function create({
  eoiCode,
  fullName,
  agribusinessName,
  valueChainFocus,
  email,
  phoneNumber,
  stateOrLocation,
  ipHash = null,
  legacyMongoId = null,
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const [result] = await execute(
    `INSERT INTO acl_aairi_eoi (
      eoi_code, full_name, agribusiness_name, value_chain_focus,
      email, phone_number, state_or_location, ip_hash, legacy_mongo_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      eoiCode,
      fullName,
      agribusinessName,
      valueChainFocus,
      normalizedEmail,
      phoneNumber,
      stateOrLocation,
      ipHash || null,
      legacyMongoId || null,
    ]
  );

  const [rows] = await execute(
    'SELECT id, eoi_code, created_at FROM acl_aairi_eoi WHERE id = ? LIMIT 1',
    [result.insertId]
  );

  const row = rows[0];
  return {
    id: row.id,
    eoiCode: row.eoi_code,
    createdAt: new Date(row.created_at),
  };
}

module.exports = {
  create,
};
