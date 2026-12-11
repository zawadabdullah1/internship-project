CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  account_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  title VARCHAR(120) NOT NULL,
  message VARCHAR(500) NOT NULL,
  read_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_notifications_user_created (user_id, created_at),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sessions_user_expiry (user_id, expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leads (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  owner_id CHAR(36) NULL,
  business_name VARCHAR(200) NOT NULL,
  business_name_normalized VARCHAR(200) NOT NULL,
  industry VARCHAR(120) NOT NULL,
  industry_normalized VARCHAR(120) NOT NULL,
  email VARCHAR(320) NULL,
  email_normalized VARCHAR(320) NULL,
  phone VARCHAR(80) NULL,
  website VARCHAR(512) NULL,
  website_normalized VARCHAR(512) NULL,
  location VARCHAR(255) NOT NULL DEFAULT '',
  location_normalized VARCHAR(255) NOT NULL DEFAULT '',
  description TEXT NULL,
  lead_score TINYINT UNSIGNED NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL DEFAULT 'Pending',
  enrichment_status VARCHAR(32) NOT NULL DEFAULT 'Not enriched',
  enrichment_source VARCHAR(120) NULL,
  source VARCHAR(120) NULL,
  social_links JSON NULL,
  date_added DATE NOT NULL,
  last_updated DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_leads_owner_email (owner_id, email_normalized),
  UNIQUE KEY uq_leads_owner_website (owner_id, website_normalized),
  UNIQUE KEY uq_leads_owner_business_identity (
    owner_id,
    business_name_normalized,
    industry_normalized,
    location_normalized
  ),
  KEY idx_leads_owner_created (owner_id, date_added),
  KEY idx_leads_status (status),
  KEY idx_leads_industry (industry),
  KEY idx_leads_location (location),
  CONSTRAINT chk_leads_score CHECK (lead_score <= 100),
  CONSTRAINT fk_leads_owner FOREIGN KEY (owner_id)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
