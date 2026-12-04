const { execute } = require('../setup/db');

async function create({
  sponsorshipCode,
  fullName,
  organisation,
  email,
  focusArea,
  requestProspectus = true,
  message,
  ipHash = null,
  legacyMongoId = null,
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const [result] = await execute(
    `INSERT INTO aairi_sponsorship_enquiries (
      sponsorship_code, full_name, organisation, email, focus_area,
      request_prospectus, message, ip_hash, legacy_mongo_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      sponsorshipCode,
      fullName,
      organisation,
      normalizedEmail,
      focusArea,
      requestProspectus ? 1 : 0,
      message,
      ipHash || null,
      legacyMongoId || null,
    ]
  );

  const [rows] = await execute(
    'SELECT id, sponsorship_code, created_at FROM aairi_sponsorship_enquiries WHERE id = ? LIMIT 1',
    [result.insertId]
  );

  const row = rows[0];
  return {
    id: row.id,
    sponsorshipCode: row.sponsorship_code,
    createdAt: new Date(row.created_at),
  };
}

async function list({ search, page = 1, pageSize = 20 } = {}) {
  const limit = Math.min(Math.max(Number(pageSize) || 20, 1), 100);
  const offset = (Math.max(Number(page) || 1, 1) - 1) * limit;
  const where = [];
  const params = [];
  if (search) {
    where.push('(sponsorship_code LIKE ? OR full_name LIKE ? OR email LIKE ? OR organisation LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [countRows] = await execute(`SELECT COUNT(*) AS total FROM aairi_sponsorship_enquiries ${whereSql}`, params);
  const [rows] = await execute(
    `SELECT id, sponsorship_code, full_name, organisation, email, focus_area, request_prospectus, message, created_at
     FROM aairi_sponsorship_enquiries ${whereSql} ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  return { items: rows, total: Number(countRows[0].total), page: Math.max(Number(page) || 1, 1), pageSize: limit };
}

module.exports = {
  create,
  list,
};
