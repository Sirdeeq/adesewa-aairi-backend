INSERT INTO admin_permissions (slug, description) VALUES
  ('content.read', 'View CMS content and overview'),
  ('content.create', 'Create CMS content'),
  ('content.edit.own', 'Edit own CMS drafts'),
  ('content.edit.all', 'Edit all CMS content'),
  ('content.review', 'Review submitted CMS content'),
  ('content.publish', 'Publish CMS content'),
  ('content.unpublish', 'Unpublish CMS content'),
  ('content.schedule', 'Schedule CMS publication'),
  ('content.feature', 'Feature CMS content'),
  ('content.archive', 'Archive CMS content'),
  ('content.delete', 'Move CMS content to trash'),
  ('content.restore', 'Restore trashed CMS content'),
  ('content.permanent_delete', 'Permanently delete CMS content'),
  ('content.revisions.read', 'View CMS revisions'),
  ('content.revisions.restore', 'Restore a CMS revision as a draft'),
  ('media.read', 'View CMS media library'),
  ('media.upload', 'Upload CMS media'),
  ('media.edit', 'Edit CMS media metadata'),
  ('media.delete', 'Delete unused CMS media'),
  ('categories.manage', 'Manage CMS categories'),
  ('tags.manage', 'Manage CMS tags')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO admin_roles (slug, name, description) VALUES
  ('content_author', 'Content Author', 'Create and edit own CMS drafts'),
  ('content_editor', 'Content Editor', 'Edit and review CMS content'),
  ('content_publisher', 'Content Publisher', 'Publish, unpublish, and schedule CMS content')
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'super_admin'
  AND p.slug IN (
    'content.read','content.create','content.edit.own','content.edit.all','content.review',
    'content.publish','content.unpublish','content.schedule','content.feature','content.archive',
    'content.delete','content.restore','content.permanent_delete',
    'content.revisions.read','content.revisions.restore',
    'media.read','media.upload','media.edit','media.delete',
    'categories.manage','tags.manage'
  )
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'programme_admin'
  AND p.slug IN (
    'content.read','content.feature','media.read'
  )
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'communications_officer'
  AND p.slug IN (
    'content.read','content.create','content.edit.own','content.edit.all','content.review',
    'content.publish','content.unpublish','content.schedule','content.feature','content.archive',
    'content.delete','content.restore',
    'content.revisions.read','content.revisions.restore',
    'media.read','media.upload','media.edit','media.delete',
    'categories.manage','tags.manage'
  )
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'analyst'
  AND p.slug IN ('content.read','media.read')
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'content_author'
  AND p.slug IN (
    'content.read','content.create','content.edit.own',
    'content.revisions.read','media.read','media.upload'
  )
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'content_editor'
  AND p.slug IN (
    'content.read','content.create','content.edit.own','content.edit.all','content.review',
    'content.revisions.read','content.revisions.restore',
    'media.read','media.upload','media.edit','categories.manage','tags.manage'
  )
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'content_publisher'
  AND p.slug IN (
    'content.read','content.create','content.edit.all','content.review',
    'content.publish','content.unpublish','content.schedule','content.feature','content.archive',
    'content.delete','content.restore',
    'content.revisions.read','content.revisions.restore',
    'media.read','media.upload','media.edit','categories.manage','tags.manage'
  )
ON DUPLICATE KEY UPDATE role_id = role_id;
