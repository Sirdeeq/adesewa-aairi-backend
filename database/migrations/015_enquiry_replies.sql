CREATE TABLE IF NOT EXISTS aairi_enquiry_replies (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  enquiry_id BIGINT UNSIGNED NOT NULL,
  actor_id BIGINT UNSIGNED NULL,
  to_email VARCHAR(190) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  delivery ENUM('sent', 'mailto', 'failed') NOT NULL DEFAULT 'mailto',
  error_message VARCHAR(255) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_aairi_enquiry_replies_enquiry (enquiry_id),
  CONSTRAINT fk_aairi_enquiry_replies_enquiry
    FOREIGN KEY (enquiry_id) REFERENCES aairi_contact_enquiries (id) ON DELETE CASCADE,
  CONSTRAINT fk_aairi_enquiry_replies_actor
    FOREIGN KEY (actor_id) REFERENCES admin_users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
