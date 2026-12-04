const { execute } = require('../setup/db');

async function listCategories() {
  const [rows] = await execute('SELECT id, name, slug, description FROM aairi_content_categories ORDER BY name');
  return rows;
}

async function createCategory(data) {
  const [result] = await execute(
    'INSERT INTO aairi_content_categories (name, slug, description) VALUES (?, ?, ?)',
    [data.name, data.slug, data.description || null]
  );
  return result.insertId;
}

async function updateCategory(id, data) {
  await execute('UPDATE aairi_content_categories SET name = ?, slug = ?, description = ? WHERE id = ?', [
    data.name,
    data.slug,
    data.description || null,
    id,
  ]);
}

async function deleteCategory(id) {
  await execute('DELETE FROM aairi_content_categories WHERE id = ?', [id]);
}

async function listTags() {
  const [rows] = await execute('SELECT id, name, slug FROM aairi_content_tags ORDER BY name');
  return rows;
}

async function createTag(data) {
  const [result] = await execute('INSERT INTO aairi_content_tags (name, slug) VALUES (?, ?)', [data.name, data.slug]);
  return result.insertId;
}

async function deleteTag(id) {
  await execute('DELETE FROM aairi_content_tags WHERE id = ?', [id]);
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listTags,
  createTag,
  deleteTag,
};
