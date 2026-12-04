CREATE TABLE IF NOT EXISTS aairi_sponsorship_enquiries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  sponsorship_code VARCHAR(32) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  organisation VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL,
  focus_area ENUM(
    'Programme & Bootcamp Support',
    'Awards & Recognition Conference',
    'Botswana Pre-Investors Forum',
    'Toronto Follow-Up Forum',
    'General Programme Sponsorship'
  ) NOT NULL,
  request_prospectus TINYINT(1) NOT NULL DEFAULT 1,
  message TEXT NOT NULL,
  ip_hash CHAR(64) NULL,
  legacy_mongo_id VARCHAR(24) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_sponsorship_code (sponsorship_code),
  UNIQUE KEY uq_aairi_sponsorship_legacy_mongo_id (legacy_mongo_id),
  KEY idx_aairi_sponsorship_email (email),
  KEY idx_aairi_sponsorship_focus_area (focus_area),
  KEY idx_aairi_sponsorship_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
