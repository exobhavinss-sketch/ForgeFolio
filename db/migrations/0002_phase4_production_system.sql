-- Migration 0002: Phase 4 Portfolio Production, Generation & Delivery System

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  whatsapp TEXT NOT NULL,
  college TEXT NOT NULL,
  course TEXT NOT NULL,
  enquiry_id INTEGER REFERENCES enquiries(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_enquiry_id ON customers(enquiry_id);

CREATE TABLE IF NOT EXISTS portfolio_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  theme_mode TEXT NOT NULL CHECK (theme_mode IN ('dark', 'light', 'editorial')),
  is_available INTEGER NOT NULL DEFAULT 1,
  config_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT NOT NULL UNIQUE,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  enquiry_id INTEGER REFERENCES enquiries(id) ON DELETE SET NULL,
  package_id TEXT NOT NULL CHECK (package_id IN ('starter', 'professional', 'premium')),
  package_amount INTEGER NOT NULL CHECK (package_amount >= 0),
  payment_status TEXT NOT NULL DEFAULT 'Unpaid' CHECK (
    payment_status IN ('Unpaid', 'Payment Pending', 'Paid', 'Refunded')
  ),
  order_status TEXT NOT NULL DEFAULT 'New Order' CHECK (
    order_status IN (
      'New Order',
      'Awaiting Information',
      'Information Received',
      'In Production',
      'Under Review',
      'Awaiting Customer Approval',
      'Revision Requested',
      'Ready for Delivery',
      'Delivered',
      'Cancelled'
    )
  ),
  expected_delivery_date TEXT,
  assigned_template_id INTEGER REFERENCES portfolio_templates(id) ON DELETE SET NULL,
  published_url TEXT,
  max_revisions INTEGER NOT NULL DEFAULT 2 CHECK (max_revisions >= 0),
  revisions_used INTEGER NOT NULL DEFAULT 0 CHECK (revisions_used >= 0),
  paid_at TEXT,
  paid_by_admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_order_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

CREATE TABLE IF NOT EXISTS student_portfolio_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  headline TEXT NOT NULL DEFAULT '',
  about_me TEXT NOT NULL DEFAULT '',
  profile_photo_key TEXT,
  city TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  github_url TEXT NOT NULL DEFAULT '',
  linkedin_url TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  blog_url TEXT NOT NULL DEFAULT '',
  other_links_json TEXT NOT NULL DEFAULT '[]',
  resume_file_key TEXT,
  resume_file_name TEXT,
  preferred_template_slug TEXT,
  theme_preference TEXT NOT NULL DEFAULT 'light' CHECK (theme_preference IN ('light', 'dark', 'auto')),
  accent_preference TEXT NOT NULL DEFAULT '#0071e3',
  additional_requirements TEXT NOT NULL DEFAULT '',
  is_draft INTEGER NOT NULL DEFAULT 1,
  submitted_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS portfolio_education (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES student_portfolio_profiles(id) ON DELETE CASCADE,
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  specialization TEXT NOT NULL DEFAULT '',
  year_or_graduation TEXT NOT NULL DEFAULT '',
  academic_details TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_portfolio_education_profile_id ON portfolio_education(profile_id);

CREATE TABLE IF NOT EXISTS portfolio_skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES student_portfolio_profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('technical', 'languages', 'frameworks', 'tools', 'other')),
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_portfolio_skills_profile_id ON portfolio_skills(profile_id);

CREATE TABLE IF NOT EXISTS portfolio_projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES student_portfolio_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  technologies_json TEXT NOT NULL DEFAULT '[]',
  github_url TEXT NOT NULL DEFAULT '',
  live_url TEXT NOT NULL DEFAULT '',
  thumbnail_key TEXT,
  highlights_json TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_portfolio_projects_profile_id ON portfolio_projects(profile_id);

CREATE TABLE IF NOT EXISTS portfolio_certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES student_portfolio_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  issuing_organization TEXT NOT NULL,
  issue_date TEXT NOT NULL DEFAULT '',
  credential_url TEXT NOT NULL DEFAULT '',
  certificate_file_key TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_portfolio_certifications_profile_id ON portfolio_certifications(profile_id);

CREATE TABLE IF NOT EXISTS portfolio_experience (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES student_portfolio_profiles(id) ON DELETE CASCADE,
  organization TEXT NOT NULL,
  role TEXT NOT NULL,
  start_date TEXT NOT NULL DEFAULT '',
  end_date TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_portfolio_experience_profile_id ON portfolio_experience(profile_id);

CREATE TABLE IF NOT EXISTS portfolio_achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_id INTEGER NOT NULL REFERENCES student_portfolio_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  achievement_date TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_portfolio_achievements_profile_id ON portfolio_achievements(profile_id);

CREATE TABLE IF NOT EXISTS portfolio_projects_management (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  template_id INTEGER REFERENCES portfolio_templates(id) ON DELETE SET NULL,
  production_status TEXT NOT NULL DEFAULT 'draft' CHECK (
    production_status IN (
      'draft',
      'generated',
      'under_review',
      'awaiting_customer_approval',
      'revision_requested',
      'approved',
      'ready_for_delivery',
      'delivered'
    )
  ),
  completeness_score INTEGER NOT NULL DEFAULT 0 CHECK (completeness_score >= 0 AND completeness_score <= 100),
  missing_fields_json TEXT NOT NULL DEFAULT '[]',
  admin_notes TEXT NOT NULL DEFAULT '',
  generated_at TEXT,
  approved_at TEXT,
  approved_by_admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_ppm_slug ON portfolio_projects_management(slug);
CREATE INDEX IF NOT EXISTS idx_ppm_status ON portfolio_projects_management(production_status);

CREATE TABLE IF NOT EXISTS portfolio_submission_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  token_prefix TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  used_at TEXT,
  created_by_admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sub_tokens_order_id ON portfolio_submission_tokens(order_id);
CREATE INDEX IF NOT EXISTS idx_sub_tokens_hash ON portfolio_submission_tokens(token_hash);

CREATE TABLE IF NOT EXISTS portfolio_review_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  project_id INTEGER NOT NULL REFERENCES portfolio_projects_management(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  token_prefix TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_by_admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_rev_tokens_order_id ON portfolio_review_tokens(order_id);
CREATE INDEX IF NOT EXISTS idx_rev_tokens_hash ON portfolio_review_tokens(token_hash);

CREATE TABLE IF NOT EXISTS portfolio_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES portfolio_projects_management(id) ON DELETE CASCADE,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  review_token_id INTEGER REFERENCES portfolio_review_tokens(id) ON DELETE SET NULL,
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'revision_requested')),
  comments TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_feedback_project_id ON portfolio_feedback(project_id);

CREATE TABLE IF NOT EXISTS portfolio_deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  project_id INTEGER NOT NULL REFERENCES portfolio_projects_management(id) ON DELETE CASCADE,
  delivery_token_hash TEXT NOT NULL UNIQUE,
  published_url TEXT NOT NULL DEFAULT '',
  deployment_status TEXT NOT NULL DEFAULT 'not_deployed' CHECK (
    deployment_status IN ('not_deployed', 'staging', 'deployed')
  ),
  delivery_date TEXT,
  customer_approved INTEGER NOT NULL DEFAULT 0,
  delivery_notes TEXT NOT NULL DEFAULT '',
  whatsapp_message TEXT NOT NULL DEFAULT '',
  delivered_by_admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_deliveries_token_hash ON portfolio_deliveries(delivery_token_hash);

CREATE TABLE IF NOT EXISTS uploaded_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  object_key TEXT NOT NULL UNIQUE,
  visibility TEXT NOT NULL CHECK (visibility IN ('public', 'private')),
  bucket TEXT NOT NULL,
  asset_kind TEXT NOT NULL CHECK (asset_kind IN ('profile_photo', 'project_thumbnail', 'resume', 'certificate')),
  original_name_sanitized TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK (byte_size > 0),
  sha256 TEXT NOT NULL,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_uploaded_files_order_id ON uploaded_files(order_id);

INSERT OR IGNORE INTO portfolio_templates (slug, name, description, theme_mode, is_available, config_json) VALUES
  (
    'developer-pro',
    'Developer Pro',
    'Modern dark developer portfolio with terminal-inspired typography, project stack filters, GitHub links, resume download, and contact section.',
    'dark',
    1,
    '{"accentDefault":"#3b82f6","supportsDarkMode":true,"layout":"developer-grid","sections":["hero","skills","projects","experience","education","certifications","achievements","resume","contact"]}'
  ),
  (
    'minimal-student',
    'Minimal Student',
    'Clean and elegant light interface with crisp whitespace, structured education, skills matrix, projects, certifications, resume, and contact.',
    'light',
    1,
    '{"accentDefault":"#0071e3","supportsDarkMode":false,"layout":"minimal-editorial","sections":["hero","education","skills","projects","certifications","experience","achievements","resume","contact"]}'
  ),
  (
    'creative-professional',
    'Creative Professional',
    'Editorial and expressive portfolio featuring distinctive display typography, featured case studies, experience timeline, achievements, and contact.',
    'editorial',
    1,
    '{"accentDefault":"#1d1d1f","supportsDarkMode":false,"layout":"editorial-showcase","sections":["hero","projects","experience","achievements","skills","education","certifications","resume","contact"]}'
  );
