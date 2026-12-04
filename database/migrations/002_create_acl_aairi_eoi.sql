CREATE TABLE IF NOT EXISTS acl_aairi_eoi (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  eoi_code VARCHAR(32) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  agribusiness_name VARCHAR(150) NOT NULL,
  value_chain_focus VARCHAR(180) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone_number VARCHAR(40) NOT NULL,
  state_or_location VARCHAR(120) NOT NULL,
  ip_hash CHAR(64) NULL,
  legacy_mongo_id VARCHAR(24) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_acl_aairi_eoi_code (eoi_code),
  UNIQUE KEY uq_acl_aairi_eoi_legacy_mongo_id (legacy_mongo_id),
  KEY idx_acl_aairi_eoi_email (email),
  KEY idx_acl_aairi_eoi_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
