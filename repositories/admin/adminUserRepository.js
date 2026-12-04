const { execute } = require('../../setup/db');

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    passwordHash: row.password_hash,
    status: row.status,
    mustChangePassword: Boolean(row.must_change_password),
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function findByEmail(email) {
  const [rows] = await execute(
    'SELECT * FROM admin_users WHERE email = ? LIMIT 1',
    [email.trim().toLowerCase()]
  );
  return mapUser(rows[0]);
}

async function findById(id) {
  const [rows] = await execute('SELECT * FROM admin_users WHERE id = ? LIMIT 1', [id]);
  return mapUser(rows[0]);
}

async function countActiveSuperAdmins() {
  const [rows] = await execute(
    `SELECT COUNT(DISTINCT u.id) AS total
     FROM admin_users u
     INNER JOIN admin_user_roles ur ON ur.user_id = u.id
     INNER JOIN admin_roles r ON r.id = ur.role_id
     WHERE u.status = 'active' AND r.slug = 'super_admin'`
  );
  return Number(rows[0].total);
}

async function listUsers() {
  const [rows] = await execute(
    `SELECT u.id, u.email, u.full_name, u.status, u.last_login_at, u.created_at,
            GROUP_CONCAT(r.slug ORDER BY r.slug SEPARATOR ',') AS roles
     FROM admin_users u
     LEFT JOIN admin_user_roles ur ON ur.user_id = u.id
     LEFT JOIN admin_roles r ON r.id = ur.role_id
     GROUP BY u.id
     ORDER BY u.created_at DESC`
  );
  return rows.map((row) => ({
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    status: row.status,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
    roles: row.roles ? row.roles.split(',') : [],
  }));
}

async function createUser({ email, fullName, passwordHash, status }, connection) {
  const exec = connection ? connection.execute.bind(connection) : execute;
  const [result] = await exec(
    `INSERT INTO admin_users (email, full_name, password_hash, status)
     VALUES (?, ?, ?, ?)`,
    [email.trim().toLowerCase(), fullName, passwordHash, status]
  );
  return result.insertId;
}

async function updatePassword(userId, passwordHash, status = 'active') {
  await execute(
    `UPDATE admin_users
     SET password_hash = ?, status = ?, must_change_password = 0
     WHERE id = ?`,
    [passwordHash, status, userId]
  );
}

async function markLogin(userId) {
  await execute('UPDATE admin_users SET last_login_at = CURRENT_TIMESTAMP(3) WHERE id = ?', [userId]);
}

async function updateStatus(userId, status) {
  await execute('UPDATE admin_users SET status = ? WHERE id = ?', [status, userId]);
}

async function getPermissionsForUser(userId) {
  const [rows] = await execute(
    `SELECT DISTINCT p.slug
     FROM admin_user_roles ur
     INNER JOIN admin_role_permissions rp ON rp.role_id = ur.role_id
     INNER JOIN admin_permissions p ON p.id = rp.permission_id
     WHERE ur.user_id = ?`,
    [userId]
  );
  return rows.map((row) => row.slug);
}

async function getRolesForUser(userId) {
  const [rows] = await execute(
    `SELECT r.slug, r.name
     FROM admin_user_roles ur
     INNER JOIN admin_roles r ON r.id = ur.role_id
     WHERE ur.user_id = ?`,
    [userId]
  );
  return rows.map((row) => ({ slug: row.slug, name: row.name }));
}

async function findRoleIdBySlug(slug) {
  const [rows] = await execute('SELECT id FROM admin_roles WHERE slug = ? LIMIT 1', [slug]);
  return rows[0] ? rows[0].id : null;
}

async function replaceUserRoles(userId, roleIds, connection) {
  const exec = connection ? connection.execute.bind(connection) : execute;
  await exec('DELETE FROM admin_user_roles WHERE user_id = ?', [userId]);
  for (const roleId of roleIds) {
    await exec('INSERT INTO admin_user_roles (user_id, role_id) VALUES (?, ?)', [userId, roleId]);
  }
}

async function listRoles() {
  const [rows] = await execute(
    'SELECT id, slug, name, description FROM admin_roles ORDER BY name'
  );
  return rows;
}

async function countUsers() {
  const [rows] = await execute('SELECT COUNT(*) AS total FROM admin_users');
  return Number(rows[0].total);
}

module.exports = {
  findByEmail,
  findById,
  countActiveSuperAdmins,
  listUsers,
  createUser,
  updatePassword,
  markLogin,
  updateStatus,
  getPermissionsForUser,
  getRolesForUser,
  findRoleIdBySlug,
  replaceUserRoles,
  listRoles,
  countUsers,
};
