CREATE TABLE IF NOT EXISTS aairi_contact_enquiries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  enquiry_code VARCHAR(32) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  organisation VARCHAR(150) NULL,
  email VARCHAR(190) NOT NULL,
  category ENUM(
    'Agribusiness application',
    'Bootcamp enquiry',
    'Investor enquiry',
    'Awards and recognition',
    'Sponsorship',
    'Strategic partnership',
    'Media enquiry',
    'General enquiry'
  ) NOT NULL,
  message TEXT NOT NULL,
  ip_hash CHAR(64) NULL,
  legacy_mongo_id VARCHAR(24) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_contact_enquiry_code (enquiry_code),
  UNIQUE KEY uq_aairi_contact_legacy_mongo_id (legacy_mongo_id),
  KEY idx_aairi_contact_email (email),
  KEY idx_aairi_contact_category (category),
  KEY idx_aairi_contact_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
