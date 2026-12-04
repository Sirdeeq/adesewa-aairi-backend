const { execute } = require('../setup/db');

function mapAsset(row) {
  if (!row) return null;
  return {
    id: row.id,
    originalFilename: row.original_filename,
    storageKey: row.storage_key,
    storageProvider: row.storage_provider,
    mimeType: row.mime_type,
    fileSize: Number(row.file_size),
    width: row.width,
    height: row.height,
    durationSeconds: row.duration_seconds,
    altText: row.alt_text,
    caption: row.caption,
    credit: row.credit,
    visibility: row.visibility,
    uploadedBy: row.uploaded_by,
    createdAt: row.created_at,
  };
}

async function create(data) {
  const [result] = await execute(
    `INSERT INTO aairi_media_assets
      (original_filename, storage_key, storage_provider, mime_type, file_size, width, height,
       duration_seconds, alt_text, caption, credit, visibility, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.originalFilename,
      data.storageKey,
      data.storageProvider,
      data.mimeType,
      data.fileSize,
      data.width || null,
      data.height || null,
      data.durationSeconds || null,
      data.altText || null,
      data.caption || null,
      data.credit || null,
      data.visibility || 'private',
      data.uploadedBy || null,
    ]
  );
  return result.insertId;
}

async function findById(id) {
  const [rows] = await execute('SELECT * FROM aairi_media_assets WHERE id = ?', [id]);
  return mapAsset(rows[0]);
}

async function list({ search, mime, page, pageSize }) {
  const limit = Math.min(Math.max(Number(pageSize) || 24, 1), 100);
  const offset = (Math.max(Number(page) || 1, 1) - 1) * limit;
  const where = [];
  const params = [];
  if (search) {
    where.push('(original_filename LIKE ? OR alt_text LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  if (mime) {
    where.push('mime_type LIKE ?');
    params.push(`${mime}%`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [countRows] = await execute(`SELECT COUNT(*) AS total FROM aairi_media_assets ${whereSql}`, params);
  const [rows] = await execute(
    `SELECT * FROM aairi_media_assets ${whereSql} ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  return {
    items: rows.map(mapAsset),
    total: Number(countRows[0].total),
    page: Math.max(Number(page) || 1, 1),
    pageSize: limit,
  };
}

async function update(id, data) {
  await execute(
    `UPDATE aairi_media_assets
     SET alt_text = ?, caption = ?, credit = ?, visibility = ?
     WHERE id = ?`,
    [data.altText || null, data.caption || null, data.credit || null, data.visibility || 'private', id]
  );
}

async function setVisibility(id, visibility) {
  await execute('UPDATE aairi_media_assets SET visibility = ? WHERE id = ?', [visibility, id]);
}

async function remove(id) {
  await execute('DELETE FROM aairi_media_assets WHERE id = ?', [id]);
}

module.exports = {
  mapAsset,
  create,
  findById,
  list,
  update,
  setVisibility,
  remove,
};
