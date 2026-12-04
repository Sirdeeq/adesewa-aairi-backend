const { execute } = require('../../setup/db');

async function create({ userId, tokenHash, purpose, expiresAt }) {
  await execute(
    `INSERT INTO admin_auth_tokens (user_id, token_hash, purpose, expires_at)
     VALUES (?, ?, ?, ?)`,
    [userId, tokenHash, purpose, expiresAt]
  );
}

async function findValid(tokenHash, purpose) {
  const [rows] = await execute(
    `SELECT * FROM admin_auth_tokens
     WHERE token_hash = ? AND purpose = ? AND used_at IS NULL AND expires_at > CURRENT_TIMESTAMP(3)
     LIMIT 1`,
    [tokenHash, purpose]
  );
  return rows[0] || null;
}

async function markUsed(id) {
  await execute(
    'UPDATE admin_auth_tokens SET used_at = CURRENT_TIMESTAMP(3) WHERE id = ?',
    [id]
  );
}

async function invalidateUnused(userId, purpose) {
  await execute(
    `UPDATE admin_auth_tokens
     SET used_at = CURRENT_TIMESTAMP(3)
     WHERE user_id = ? AND purpose = ? AND used_at IS NULL`,
    [userId, purpose]
  );
}

module.exports = {
  create,
  findValid,
  markUsed,
  invalidateUnused,
};
