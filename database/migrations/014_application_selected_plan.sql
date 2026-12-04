ALTER TABLE aairi_applications
  ADD COLUMN selected_fee_id BIGINT UNSIGNED NULL AFTER capital_needed_usd,
  ADD CONSTRAINT fk_aairi_app_selected_fee
    FOREIGN KEY (selected_fee_id) REFERENCES aairi_fee_configurations (id) ON DELETE SET NULL;

CREATE INDEX idx_aairi_app_selected_fee ON aairi_applications (selected_fee_id);
