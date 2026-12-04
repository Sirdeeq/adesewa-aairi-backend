INSERT INTO admin_permissions (slug, description) VALUES
  ('applications.read', 'View applications and payloads'),
  ('applications.review', 'Score and recommend assigned applications'),
  ('applications.assign', 'Assign reviewers'),
  ('applications.status', 'Change application workflow status'),
  ('applications.approve', 'Approve applications for programme progression'),
  ('applications.reject', 'Reject or mark applications as not selected'),
  ('applications.export', 'Export application records'),
  ('applications.notes', 'Add internal application notes'),
  ('enquiries.read', 'View AAIRI contact enquiries'),
  ('enquiries.manage', 'Assign and update AAIRI enquiries'),
  ('acl.eoi.read', 'View ACL AAIRI expressions of interest'),
  ('acl.eoi.manage', 'Manage ACL AAIRI expressions of interest'),
  ('investors.read', 'View investor interest records'),
  ('investors.manage', 'Update investor relationship records'),
  ('sponsorships.read', 'View sponsorship enquiries'),
  ('sponsorships.manage', 'Update sponsorship enquiries'),
  ('users.manage', 'Invite, activate, and deactivate administrators'),
  ('roles.manage', 'Assign roles and permissions'),
  ('audit.read', 'View audit logs'),
  ('settings.manage', 'Update non-secret system settings'),
  ('reports.read', 'View operational reports'),
  ('reports.export', 'Export operational reports')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO admin_roles (slug, name, description) VALUES
  ('super_admin', 'Super Administrator', 'Full platform management'),
  ('programme_admin', 'Programme Administrator', 'Programme operations and application workflow'),
  ('application_reviewer', 'Application Reviewer', 'Assigned application review only'),
  ('investor_relations', 'Investor Relations Officer', 'Investor pipeline and communications'),
  ('partnership_officer', 'Partnership and Sponsorship Officer', 'Sponsorships and institutional partners'),
  ('finance_officer', 'Finance Officer', 'Fees, payments, and financial reports'),
  ('communications_officer', 'Communications Officer', 'Enquiries and programme communications'),
  ('analyst', 'Read-Only Analyst', 'Reports and analytics without record mutation')
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'super_admin'
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p ON p.slug IN (
  'applications.read', 'applications.review', 'applications.assign', 'applications.status',
  'applications.approve', 'applications.reject', 'applications.export', 'applications.notes',
  'enquiries.read', 'enquiries.manage', 'acl.eoi.read', 'acl.eoi.manage',
  'investors.read', 'investors.manage', 'sponsorships.read', 'sponsorships.manage',
  'audit.read', 'reports.read', 'reports.export'
)
WHERE r.slug = 'programme_admin'
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p ON p.slug IN (
  'applications.read', 'applications.review', 'applications.notes'
)
WHERE r.slug = 'application_reviewer'
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p ON p.slug IN (
  'investors.read', 'investors.manage', 'enquiries.read', 'reports.read'
)
WHERE r.slug = 'investor_relations'
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p ON p.slug IN (
  'sponsorships.read', 'sponsorships.manage', 'enquiries.read', 'acl.eoi.read', 'reports.read'
)
WHERE r.slug = 'partnership_officer'
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p ON p.slug IN (
  'reports.read', 'reports.export'
)
WHERE r.slug = 'finance_officer'
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p ON p.slug IN (
  'enquiries.read', 'enquiries.manage', 'acl.eoi.read'
)
WHERE r.slug = 'communications_officer'
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p ON p.slug IN (
  'applications.read', 'investors.read', 'sponsorships.read', 'enquiries.read',
  'reports.read', 'audit.read'
)
WHERE r.slug = 'analyst'
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO system_settings (setting_key, setting_value)
VALUES
  ('organisation', JSON_OBJECT(
    'name', 'African Agribusiness Investment-Readiness & Recognition Initiative',
    'shortName', 'AAIRI',
    'initiator', 'Adesewa Concept Ltd (ACL)'
  )),
  ('theme', JSON_OBJECT('defaultTheme', 'dark'))
ON DUPLICATE KEY UPDATE setting_key = setting_key;
