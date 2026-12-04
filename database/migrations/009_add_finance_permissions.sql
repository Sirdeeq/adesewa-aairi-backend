INSERT INTO admin_permissions (slug, description) VALUES
  ('finance.read', 'View finance overview and currency totals'),
  ('finance.reports.read', 'View financial reports'),
  ('finance.reports.export', 'Export financial reports'),
  ('payments.read', 'View payment attempts and verified payments'),
  ('payments.reverify', 'Reverify Flutterwave transactions with the provider'),
  ('bank_transfers.read', 'View international bank transfer submissions'),
  ('bank_transfers.review', 'Review bank transfer evidence'),
  ('bank_transfers.approve', 'Confirm receipt of SWIFT funds'),
  ('bank_transfers.reject', 'Reject bank transfer evidence'),
  ('payment_documents.read', 'Access private proof-of-payment files'),
  ('invoices.create', 'Issue invoices'),
  ('invoices.read', 'View invoices'),
  ('invoices.cancel', 'Cancel unpaid invoices'),
  ('fees.read', 'View fee configurations'),
  ('fees.manage', 'Create and update fees'),
  ('fees.publish', 'Publish fees for invoicing'),
  ('refunds.request', 'Request refunds (disabled until policy approval)'),
  ('refunds.approve', 'Approve refunds (disabled until policy approval)'),
  ('payment_settings.manage', 'Draft payment settings'),
  ('payment_settings.approve', 'Approve bank detail changes'),
  ('reconciliation.manage', 'Flag and resolve reconciliation items'),
  ('finance.audit.read', 'View financial audit entries')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'super_admin'
  AND p.slug IN (
    'finance.read','finance.reports.read','finance.reports.export',
    'payments.read','payments.reverify',
    'bank_transfers.read','bank_transfers.review','bank_transfers.approve','bank_transfers.reject',
    'payment_documents.read','invoices.create','invoices.read','invoices.cancel',
    'fees.read','fees.manage','fees.publish',
    'refunds.request','refunds.approve',
    'payment_settings.manage','payment_settings.approve',
    'reconciliation.manage','finance.audit.read'
  )
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'finance_officer'
  AND p.slug IN (
    'finance.read','finance.reports.read','finance.reports.export',
    'payments.read','payments.reverify',
    'bank_transfers.read','bank_transfers.review','bank_transfers.approve','bank_transfers.reject',
    'payment_documents.read','invoices.read',
    'fees.read','reconciliation.manage','finance.audit.read'
  )
ON DUPLICATE KEY UPDATE role_id = role_id;

INSERT INTO admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM admin_roles r
JOIN admin_permissions p
WHERE r.slug = 'programme_admin'
  AND p.slug IN (
    'finance.read','payments.read','invoices.create','invoices.read','fees.read','fees.manage'
  )
ON DUPLICATE KEY UPDATE role_id = role_id;
