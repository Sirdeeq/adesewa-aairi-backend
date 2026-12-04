const { execute } = require('../setup/db');

async function create({
  registrationCode,
  fullName,
  organisation,
  role = null,
  email,
  phone = null,
  investorType,
  forumInterest,
  focusValueChains = [],
  ticketSizeRange = null,
  notes = null,
  legacyMongoId = null,
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const [result] = await execute(
    `INSERT INTO aairi_investor_interests (
      registration_code, full_name, organisation, role, email, phone,
      investor_type, forum_interest, focus_value_chains, ticket_size_range, notes, legacy_mongo_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      registrationCode,
      fullName,
      organisation,
      role || null,
      normalizedEmail,
      phone || null,
      investorType,
      JSON.stringify(forumInterest),
      JSON.stringify(focusValueChains || []),
      ticketSizeRange || null,
      notes || null,
      legacyMongoId || null,
    ]
  );

  const [rows] = await execute(
    'SELECT id, registration_code, created_at FROM aairi_investor_interests WHERE id = ? LIMIT 1',
    [result.insertId]
  );

  const row = rows[0];
  return {
    id: row.id,
    registrationCode: row.registration_code,
    createdAt: new Date(row.created_at),
  };
}

async function list({ search, page = 1, pageSize = 20 } = {}) {
  const limit = Math.min(Math.max(Number(pageSize) || 20, 1), 100);
  const offset = (Math.max(Number(page) || 1, 1) - 1) * limit;
  const where = [];
  const params = [];
  if (search) {
    where.push('(registration_code LIKE ? OR full_name LIKE ? OR email LIKE ? OR organisation LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [countRows] = await execute(`SELECT COUNT(*) AS total FROM aairi_investor_interests ${whereSql}`, params);
  const [rows] = await execute(
    `SELECT id, registration_code, full_name, organisation, role, email, phone, investor_type,
            forum_interest, focus_value_chains, ticket_size_range, notes, created_at
     FROM aairi_investor_interests ${whereSql} ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  return {
    items: rows.map((row) => ({
      ...row,
      forum_interest: typeof row.forum_interest === 'string' ? JSON.parse(row.forum_interest) : row.forum_interest,
      focus_value_chains:
        typeof row.focus_value_chains === 'string' ? JSON.parse(row.focus_value_chains) : row.focus_value_chains,
    })),
    total: Number(countRows[0].total),
    page: Math.max(Number(page) || 1, 1),
    pageSize: limit,
  };
}

module.exports = {
  create,
  list,
};
