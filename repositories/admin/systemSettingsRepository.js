const { execute } = require('../../setup/db');

const PUBLIC_KEYS = new Set(['organisation', 'theme']);

async function getAllPublic() {
  const [rows] = await execute(
    `SELECT setting_key, setting_value, updated_at
     FROM system_settings
     WHERE setting_key IN (?, ?)`,
    ['organisation', 'theme']
  );
  const settings = {};
  for (const row of rows) {
    settings[row.setting_key] =
      typeof row.setting_value === 'string' ? JSON.parse(row.setting_value) : row.setting_value;
  }
  return settings;
}

async function upsert(key, value, updatedBy) {
  if (!PUBLIC_KEYS.has(key)) {
    const err = new Error('This setting cannot be changed through the admin API.');
    err.statusCode = 403;
    err.code = 'FORBIDDEN';
    throw err;
  }
  await execute(
    `INSERT INTO system_settings (setting_key, setting_value, updated_by)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by = VALUES(updated_by)`,
    [key, JSON.stringify(value), updatedBy || null]
  );
}

module.exports = {
  PUBLIC_KEYS,
  getAllPublic,
  upsert,
};
