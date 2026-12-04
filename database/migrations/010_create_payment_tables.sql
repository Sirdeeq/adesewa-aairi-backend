CREATE TABLE IF NOT EXISTS aairi_fee_configurations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(180) NOT NULL,
  description TEXT NULL,
  programme_phase VARCHAR(80) NULL,
  currency CHAR(3) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 0,
  flutterwave_enabled TINYINT(1) NOT NULL DEFAULT 1,
  bank_transfer_enabled TINYINT(1) NOT NULL DEFAULT 1,
  current_version INT UNSIGNED NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_fee_slug (slug),
  KEY idx_aairi_fee_active (is_active, is_published)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_fee_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  fee_id BIGINT UNSIGNED NOT NULL,
  version_no INT UNSIGNED NOT NULL,
  name VARCHAR(180) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  currency CHAR(3) NOT NULL,
  snapshot JSON NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_fee_version (fee_id, version_no),
  CONSTRAINT fk_aairi_fee_versions_fee
    FOREIGN KEY (fee_id) REFERENCES aairi_fee_configurations (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_invoices (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invoice_number VARCHAR(40) NOT NULL,
  application_id BIGINT UNSIGNED NOT NULL,
  fee_id BIGINT UNSIGNED NOT NULL,
  fee_version_id BIGINT UNSIGNED NOT NULL,
  amount_due DECIMAL(15, 2) NOT NULL,
  amount_paid DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  currency CHAR(3) NOT NULL,
  status ENUM('unpaid','partially_paid','paid','overdue','cancelled','refunded') NOT NULL DEFAULT 'unpaid',
  due_at DATETIME(3) NULL,
  issued_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  paid_at DATETIME(3) NULL,
  description VARCHAR(255) NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_invoice_number (invoice_number),
  KEY idx_aairi_invoice_application (application_id),
  KEY idx_aairi_invoice_status (status),
  CONSTRAINT fk_aairi_invoices_application
    FOREIGN KEY (application_id) REFERENCES aairi_applications (id) ON DELETE RESTRICT,
  CONSTRAINT fk_aairi_invoices_fee
    FOREIGN KEY (fee_id) REFERENCES aairi_fee_configurations (id) ON DELETE RESTRICT,
  CONSTRAINT fk_aairi_invoices_fee_version
    FOREIGN KEY (fee_version_id) REFERENCES aairi_fee_versions (id) ON DELETE RESTRICT,
  CONSTRAINT fk_aairi_invoices_created_by
    FOREIGN KEY (created_by) REFERENCES admin_users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_invoice_access_tokens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invoice_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  revoked_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_invoice_token_hash (token_hash),
  KEY idx_aairi_invoice_token_invoice (invoice_id),
  CONSTRAINT fk_aairi_invoice_tokens_invoice
    FOREIGN KEY (invoice_id) REFERENCES aairi_invoices (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_payment_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invoice_id BIGINT UNSIGNED NOT NULL,
  reference VARCHAR(40) NOT NULL,
  method ENUM('flutterwave','bank_transfer') NOT NULL,
  provider VARCHAR(40) NULL,
  provider_tx_id VARCHAR(80) NULL,
  expected_amount DECIMAL(15, 2) NOT NULL,
  expected_currency CHAR(3) NOT NULL,
  status ENUM(
    'initiated','pending','awaiting_proof','awaiting_verification','under_review',
    'verified','failed','cancelled','expired','rejected','requires_reconciliation',
    'partially_refunded','refunded','disputed'
  ) NOT NULL DEFAULT 'initiated',
  checkout_url TEXT NULL,
  expires_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_payment_attempt_ref (reference),
  KEY idx_aairi_payment_attempt_invoice (invoice_id),
  KEY idx_aairi_payment_attempt_status (status),
  CONSTRAINT fk_aairi_payment_attempts_invoice
    FOREIGN KEY (invoice_id) REFERENCES aairi_invoices (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invoice_id BIGINT UNSIGNED NOT NULL,
  attempt_id BIGINT UNSIGNED NOT NULL,
  payment_reference VARCHAR(40) NOT NULL,
  method ENUM('flutterwave','bank_transfer') NOT NULL,
  provider_tx_id VARCHAR(80) NULL,
  amount_received DECIMAL(15, 2) NOT NULL,
  currency CHAR(3) NOT NULL,
  verified_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  verified_by BIGINT UNSIGNED NULL,
  settlement_status VARCHAR(40) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_payment_reference (payment_reference),
  UNIQUE KEY uq_aairi_payment_attempt (attempt_id),
  KEY idx_aairi_payment_invoice (invoice_id),
  CONSTRAINT fk_aairi_payments_invoice
    FOREIGN KEY (invoice_id) REFERENCES aairi_invoices (id) ON DELETE RESTRICT,
  CONSTRAINT fk_aairi_payments_attempt
    FOREIGN KEY (attempt_id) REFERENCES aairi_payment_attempts (id) ON DELETE RESTRICT,
  CONSTRAINT fk_aairi_payments_verified_by
    FOREIGN KEY (verified_by) REFERENCES admin_users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_bank_transfer_submissions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attempt_id BIGINT UNSIGNED NOT NULL,
  sender_account_name VARCHAR(180) NOT NULL,
  sending_bank VARCHAR(180) NOT NULL,
  sending_country VARCHAR(100) NOT NULL,
  transfer_date DATE NOT NULL,
  declared_amount DECIMAL(15, 2) NOT NULL,
  declared_currency CHAR(3) NOT NULL,
  bank_transaction_reference VARCHAR(120) NULL,
  narration VARCHAR(255) NULL,
  notes TEXT NULL,
  review_status ENUM('awaiting_verification','under_review','approved','rejected','information_requested') NOT NULL DEFAULT 'awaiting_verification',
  assigned_admin_id BIGINT UNSIGNED NULL,
  actual_amount DECIMAL(15, 2) NULL,
  actual_currency CHAR(3) NULL,
  bank_statement_reference VARCHAR(120) NULL,
  review_notes TEXT NULL,
  verified_by BIGINT UNSIGNED NULL,
  verified_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_btr_attempt (attempt_id),
  CONSTRAINT fk_aairi_btr_attempt
    FOREIGN KEY (attempt_id) REFERENCES aairi_payment_attempts (id) ON DELETE RESTRICT,
  CONSTRAINT fk_aairi_btr_assigned
    FOREIGN KEY (assigned_admin_id) REFERENCES admin_users (id) ON DELETE SET NULL,
  CONSTRAINT fk_aairi_btr_verified_by
    FOREIGN KEY (verified_by) REFERENCES admin_users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_payment_documents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  submission_id BIGINT UNSIGNED NOT NULL,
  storage_key VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(80) NOT NULL,
  byte_size INT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_aairi_paydoc_submission (submission_id),
  CONSTRAINT fk_aairi_paydoc_submission
    FOREIGN KEY (submission_id) REFERENCES aairi_bank_transfer_submissions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_payment_webhook_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  provider VARCHAR(40) NOT NULL,
  event_key VARCHAR(190) NOT NULL,
  event_type VARCHAR(80) NULL,
  related_reference VARCHAR(80) NULL,
  processing_status ENUM('received','processed','ignored','failed') NOT NULL DEFAULT 'received',
  payload_summary JSON NULL,
  error_message VARCHAR(255) NULL,
  received_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  processed_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_webhook_event_key (provider, event_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_payment_receipts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  receipt_number VARCHAR(40) NOT NULL,
  payment_id BIGINT UNSIGNED NOT NULL,
  snapshot JSON NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_receipt_number (receipt_number),
  UNIQUE KEY uq_aairi_receipt_payment (payment_id),
  CONSTRAINT fk_aairi_receipts_payment
    FOREIGN KEY (payment_id) REFERENCES aairi_payments (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_payment_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attempt_id BIGINT UNSIGNED NOT NULL,
  from_status VARCHAR(40) NULL,
  to_status VARCHAR(40) NOT NULL,
  actor_id BIGINT UNSIGNED NULL,
  reason VARCHAR(255) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_aairi_payhist_attempt (attempt_id),
  CONSTRAINT fk_aairi_payhist_attempt
    FOREIGN KEY (attempt_id) REFERENCES aairi_payment_attempts (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_payment_settings (
  setting_key VARCHAR(80) NOT NULL,
  setting_value JSON NOT NULL,
  updated_by BIGINT UNSIGNED NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (setting_key),
  CONSTRAINT fk_aairi_paysettings_updated_by
    FOREIGN KEY (updated_by) REFERENCES admin_users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO aairi_payment_settings (setting_key, setting_value)
VALUES (
  'bank_transfer',
  JSON_OBJECT(
    'bankName', 'Polaris Bank',
    'accountName', 'ADESEWA CONCEPT',
    'accountNumber', '1771664225',
    'sortCode', '076153376',
    'swiftBic', 'PRDTNGLAXXX',
    'label', 'International Bank Transfer (SWIFT)',
    'currencyNote', 'Confirm domiciliary currency with the bank before live transfers.'
  )
)
ON DUPLICATE KEY UPDATE setting_key = setting_key;
