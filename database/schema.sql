-- ACL & AAIRI Shared MySQL 8.x Schema
-- Database: acl_aairi_db
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci

CREATE DATABASE IF NOT EXISTS acl_aairi_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE acl_aairi_db;

CREATE TABLE IF NOT EXISTS schema_migrations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  filename VARCHAR(255) NOT NULL,
  checksum CHAR(64) NOT NULL,
  executed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_schema_migrations_filename (filename)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS acl_contact_inquiries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  inquiry_code VARCHAR(32) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone_number VARCHAR(40) NOT NULL,
  organization VARCHAR(150) NULL,
  state_or_location VARCHAR(120) NULL,
  category VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  consent_given TINYINT(1) NOT NULL DEFAULT 1,
  ip_hash CHAR(64) NULL,
  legacy_mongo_id VARCHAR(24) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_acl_contact_inquiry_code (inquiry_code),
  UNIQUE KEY uq_acl_contact_legacy_mongo_id (legacy_mongo_id),
  KEY idx_acl_contact_email (email),
  KEY idx_acl_contact_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS aairi_applications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference_number VARCHAR(32) NOT NULL,
  applicant_email VARCHAR(190) NOT NULL,
  enterprise_name VARCHAR(180) NOT NULL,
  country_of_operation VARCHAR(100) NOT NULL,
  primary_value_chain VARCHAR(150) NOT NULL,
  capital_needed_usd DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  payload JSON NOT NULL,
  status ENUM('received', 'under_review', 'shortlisted', 'not_selected') NOT NULL DEFAULT 'received',
  consent_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  legacy_mongo_id VARCHAR(24) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_app_reference_number (reference_number),
  UNIQUE KEY uq_aairi_app_legacy_mongo_id (legacy_mongo_id),
  KEY idx_aairi_app_ref_email (reference_number, applicant_email),
  KEY idx_aairi_app_email (applicant_email),
  KEY idx_aairi_app_status (status),
  KEY idx_aairi_app_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS aairi_investor_interests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  registration_code VARCHAR(32) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  organisation VARCHAR(150) NOT NULL,
  role VARCHAR(120) NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NULL,
  investor_type ENUM(
    'Impact Investor',
    'Development Finance Institution (DFI)',
    'Financial Institution',
    'Agricultural Investment Fund',
    'Institutional Investor',
    'Private / HNW Investor',
    'International Business Network'
  ) NOT NULL,
  forum_interest JSON NOT NULL,
  focus_value_chains JSON NOT NULL,
  ticket_size_range VARCHAR(80) NULL,
  notes TEXT NULL,
  consent_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  legacy_mongo_id VARCHAR(24) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_aairi_investor_registration_code (registration_code),
  UNIQUE KEY uq_aairi_investor_legacy_mongo_id (legacy_mongo_id),
  KEY idx_aairi_investor_email (email),
  KEY idx_aairi_investor_type (investor_type),
  KEY idx_aairi_investor_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
