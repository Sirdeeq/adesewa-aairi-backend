-- AAIRI Media & Blog CMS (content, revisions, media metadata, workflow history)

CREATE TABLE IF NOT EXISTS aairi_content_categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL,
  description VARCHAR(400) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_content_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_content_tags (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_content_tags_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_media_assets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  original_filename VARCHAR(255) NOT NULL,
  storage_key VARCHAR(400) NOT NULL,
  storage_provider VARCHAR(40) NOT NULL DEFAULT 'local',
  mime_type VARCHAR(120) NOT NULL,
  file_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  width INT UNSIGNED NULL,
  height INT UNSIGNED NULL,
  duration_seconds INT UNSIGNED NULL,
  alt_text VARCHAR(255) NULL,
  caption VARCHAR(500) NULL,
  credit VARCHAR(255) NULL,
  visibility ENUM('private', 'public') NOT NULL DEFAULT 'private',
  uploaded_by BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_media_assets_key (storage_key),
  KEY idx_aairi_media_visibility (visibility, created_at),
  KEY idx_aairi_media_mime (mime_type),
  CONSTRAINT fk_aairi_media_uploaded_by
    FOREIGN KEY (uploaded_by) REFERENCES admin_users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_contents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(220) NOT NULL,
  slug VARCHAR(240) NOT NULL,
  content_type ENUM('article', 'announcement', 'press_release', 'gallery', 'video', 'document') NOT NULL,
  category_id BIGINT UNSIGNED NULL,
  author_id BIGINT UNSIGNED NULL,
  status ENUM('draft', 'pending_review', 'published', 'scheduled', 'unpublished', 'archived', 'trashed') NOT NULL DEFAULT 'draft',
  published_revision_id BIGINT UNSIGNED NULL,
  draft_revision_id BIGINT UNSIGNED NULL,
  featured_image_id BIGINT UNSIGNED NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  featured_order INT NOT NULL DEFAULT 0,
  homepage_visible TINYINT(1) NOT NULL DEFAULT 0,
  search_visible TINYINT(1) NOT NULL DEFAULT 1,
  programme_cycle VARCHAR(40) NULL,
  published_at DATETIME(3) NULL,
  scheduled_at DATETIME(3) NULL,
  row_version INT UNSIGNED NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_contents_slug (slug),
  KEY idx_aairi_contents_status_type (status, content_type, published_at),
  KEY idx_aairi_contents_featured (is_featured, featured_order, published_at),
  KEY idx_aairi_contents_homepage (homepage_visible, published_at),
  KEY idx_aairi_contents_scheduled (status, scheduled_at),
  KEY idx_aairi_contents_deleted (deleted_at),
  CONSTRAINT fk_aairi_contents_category
    FOREIGN KEY (category_id) REFERENCES aairi_content_categories (id) ON DELETE SET NULL,
  CONSTRAINT fk_aairi_contents_author
    FOREIGN KEY (author_id) REFERENCES admin_users (id) ON DELETE SET NULL,
  CONSTRAINT fk_aairi_contents_featured_image
    FOREIGN KEY (featured_image_id) REFERENCES aairi_media_assets (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_content_revisions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  content_id BIGINT UNSIGNED NOT NULL,
  revision_number INT UNSIGNED NOT NULL,
  title VARCHAR(220) NOT NULL,
  excerpt VARCHAR(500) NULL,
  body_json JSON NOT NULL,
  body_html MEDIUMTEXT NOT NULL,
  seo_json JSON NULL,
  payload_json JSON NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_content_revision_number (content_id, revision_number),
  KEY idx_aairi_content_revisions_content (content_id, created_at),
  CONSTRAINT fk_aairi_revisions_content
    FOREIGN KEY (content_id) REFERENCES aairi_contents (id) ON DELETE CASCADE,
  CONSTRAINT fk_aairi_revisions_created_by
    FOREIGN KEY (created_by) REFERENCES admin_users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_content_tag_relations (
  content_id BIGINT UNSIGNED NOT NULL,
  tag_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (content_id, tag_id),
  CONSTRAINT fk_aairi_tagrel_content
    FOREIGN KEY (content_id) REFERENCES aairi_contents (id) ON DELETE CASCADE,
  CONSTRAINT fk_aairi_tagrel_tag
    FOREIGN KEY (tag_id) REFERENCES aairi_content_tags (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_content_media (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  content_id BIGINT UNSIGNED NOT NULL,
  asset_id BIGINT UNSIGNED NOT NULL,
  usage_type ENUM('cover', 'inline', 'gallery', 'document', 'video') NOT NULL DEFAULT 'inline',
  sort_order INT NOT NULL DEFAULT 0,
  caption VARCHAR(500) NULL,
  alt_text VARCHAR(255) NULL,
  credit VARCHAR(255) NULL,
  PRIMARY KEY (id),
  KEY idx_aairi_content_media_content (content_id, usage_type, sort_order),
  CONSTRAINT fk_aairi_content_media_content
    FOREIGN KEY (content_id) REFERENCES aairi_contents (id) ON DELETE CASCADE,
  CONSTRAINT fk_aairi_content_media_asset
    FOREIGN KEY (asset_id) REFERENCES aairi_media_assets (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_content_slug_redirects (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  old_slug VARCHAR(240) NOT NULL,
  content_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_slug_redirects_old (old_slug),
  CONSTRAINT fk_aairi_slug_redirects_content
    FOREIGN KEY (content_id) REFERENCES aairi_contents (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_content_publication_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  content_id BIGINT UNSIGNED NOT NULL,
  previous_status VARCHAR(40) NULL,
  new_status VARCHAR(40) NOT NULL,
  revision_id BIGINT UNSIGNED NULL,
  actor_id BIGINT UNSIGNED NULL,
  action VARCHAR(80) NOT NULL,
  reason VARCHAR(400) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_aairi_pubhist_content (content_id, created_at),
  CONSTRAINT fk_aairi_pubhist_content
    FOREIGN KEY (content_id) REFERENCES aairi_contents (id) ON DELETE CASCADE,
  CONSTRAINT fk_aairi_pubhist_actor
    FOREIGN KEY (actor_id) REFERENCES admin_users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS aairi_content_preview_tokens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  content_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_preview_token_hash (token_hash),
  KEY idx_aairi_preview_expires (expires_at),
  CONSTRAINT fk_aairi_preview_content
    FOREIGN KEY (content_id) REFERENCES aairi_contents (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO aairi_content_categories (name, slug, description) VALUES
  ('Programme', 'programme', 'Bootcamp, forums, and cycle updates'),
  ('Investment Readiness', 'investment-readiness', 'Enterprise and capital-readiness insights'),
  ('Partnerships', 'partnerships', 'Institutional and collaboration notices'),
  ('Events', 'events', 'Conferences, awards, and forums'),
  ('Official Statements', 'official-statements', 'Press and secretariat communications')
ON DUPLICATE KEY UPDATE name = VALUES(name);
