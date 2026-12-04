ALTER TABLE aairi_fee_configurations
  ADD COLUMN is_recommended TINYINT(1) NOT NULL DEFAULT 0 AFTER is_published,
  ADD COLUMN display_order INT NOT NULL DEFAULT 0 AFTER is_recommended,
  ADD COLUMN features_json JSON NULL AFTER description;

CREATE INDEX idx_aairi_fee_display ON aairi_fee_configurations (is_published, is_recommended, display_order);
