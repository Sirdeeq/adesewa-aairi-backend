const { execute } = require('../../setup/db');

async function create({ userId, refreshTokenHash, expiresAt, ipHash, userAgent }) {
  const [result] = await execute(
    `INSERT INTO admin_sessions (user_id, refresh_token_hash, expires_at, ip_hash, user_agent)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, refreshTokenHash, expiresAt, ipHash, userAgent ? String(userAgent).slice(0, 255) : null]
  );
  return result.insertId;
}

async function findActiveByHash(refreshTokenHash) {
  const [rows] = await execute(
    `SELECT * FROM admin_sessions
     WHERE refresh_token_hash = ? AND revoked_at IS NULL AND expires_at > CURRENT_TIMESTAMP(3)
     LIMIT 1`,
    [refreshTokenHash]
  );
  return rows[0] || null;
}

async function revokeByHash(refreshTokenHash) {
  await execute(
    `UPDATE admin_sessions SET revoked_at = CURRENT_TIMESTAMP(3)
     WHERE refresh_token_hash = ? AND revoked_at IS NULL`,
    [refreshTokenHash]
  );
}

async function revokeAllForUser(userId) {
  await execute(
    `UPDATE admin_sessions SET revoked_at = CURRENT_TIMESTAMP(3)
     WHERE user_id = ? AND revoked_at IS NULL`,
    [userId]
  );
}

async function rotate({ previousHash, userId, refreshTokenHash, expiresAt, ipHash, userAgent }) {
  await revokeByHash(previousHash);
  return create({ userId, refreshTokenHash, expiresAt, ipHash, userAgent });
}

module.exports = {
  create,
  findActiveByHash,
  revokeByHash,
  revokeAllForUser,
  rotate,
};
