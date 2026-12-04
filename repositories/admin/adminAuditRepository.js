const { execute } = require('../../setup/db');

async function create({ actorId, action, resourceType, resourceId, requestId, summary, outcome, ipHash }) {
  await execute(
    `INSERT INTO admin_audit_logs
      (actor_id, action, resource_type, resource_id, request_id, summary, outcome, ip_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      actorId || null,
      action,
      resourceType,
      resourceId ? String(resourceId) : null,
      requestId || null,
      summary ? JSON.stringify(summary) : null,
      outcome || 'success',
      ipHash || null,
    ]
  );
}

async function list({ page = 1, pageSize = 25, action, actorId }) {
  const limit = Math.min(Math.max(Number(pageSize) || 25, 1), 100);
  const offset = (Math.max(Number(page) || 1, 1) - 1) * limit;
  const where = [];
  const params = [];

  if (action) {
    where.push('action = ?');
    params.push(action);
  }
  if (actorId) {
    where.push('actor_id = ?');
    params.push(actorId);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [countRows] = await execute(
    `SELECT COUNT(*) AS total FROM admin_audit_logs ${whereSql}`,
    params
  );
  const [rows] = await execute(
    `SELECT id, actor_id, action, resource_type, resource_id, request_id, summary, outcome, created_at
     FROM admin_audit_logs
     ${whereSql}
     ORDER BY created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  return {
    items: rows.map((row) => ({
      id: row.id,
      actorId: row.actor_id,
      action: row.action,
      resourceType: row.resource_type,
      resourceId: row.resource_id,
      requestId: row.request_id,
      summary: row.summary,
      outcome: row.outcome,
      createdAt: row.created_at,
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
