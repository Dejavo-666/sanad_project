-- Task 27: content studio, usage charges, groups, app settings and newer plan fields.

CREATE TABLE usage_charges (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  metric text NOT NULL,
  period text NOT NULL,
  amount integer NOT NULL CHECK (amount > 0),
  job_id text,
  status text NOT NULL DEFAULT 'charged' CHECK (status IN ('charged', 'refunded')),
  created_at timestamptz NOT NULL DEFAULT now(),
  refunded_at timestamptz
);

CREATE UNIQUE INDEX usage_charges_metric_job_uidx
  ON usage_charges(metric, job_id)
  WHERE job_id IS NOT NULL;
CREATE INDEX usage_charges_user_metric_period_idx
  ON usage_charges(user_id, metric, period);

CREATE TABLE organizations (
  id text PRIMARY KEY,
  owner_id text NOT NULL UNIQUE REFERENCES "user"(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE organization_members (
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id text NOT NULL UNIQUE REFERENCES "user"(id) ON DELETE CASCADE,
  agreed_at timestamptz NOT NULL,
  agreement_version integer NOT NULL,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (organization_id, user_id)
);

CREATE TABLE organization_invites (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email_normalized text NOT NULL,
  code_hash text NOT NULL UNIQUE,
  created_by text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX organization_invites_organization_created_idx
  ON organization_invites(organization_id, created_at);

CREATE TABLE studio_pieces (
  id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('lesson', 'tool_guide', 'component', 'troubleshooting', 'project_guide')),
  category_slug text NOT NULL REFERENCES categories(slug) ON DELETE RESTRICT,
  level integer NOT NULL CHECK (level BETWEEN 1 AND 4),
  slug text NOT NULL UNIQUE,
  risk_level text NOT NULL DEFAULT 'low'
    CHECK (risk_level IN ('low', 'caution', 'high', 'professional_only')),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'checking', 'review', 'published', 'returned', 'hidden')),
  hidden_by_reports boolean NOT NULL DEFAULT false,
  trust text NOT NULL DEFAULT 'general_ai'
    CHECK (trust IN ('general_ai', 'expert')),
  published_version integer,
  latest_version integer NOT NULL DEFAULT 0,
  outdated_after date,
  return_reason text,
  brief jsonb NOT NULL DEFAULT '{}'::jsonb,
  batch_id text,
  job_id text,
  created_by text REFERENCES "user"(id) ON DELETE SET NULL,
  reviewed_by text REFERENCES "user"(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX studio_pieces_status_updated_at_idx
  ON studio_pieces(status, updated_at);
CREATE INDEX studio_pieces_kind_category_slug_idx
  ON studio_pieces(kind, category_slug);
CREATE INDEX studio_pieces_outdated_after_idx
  ON studio_pieces(outdated_after);

CREATE TABLE studio_versions (
  piece_id text NOT NULL REFERENCES studio_pieces(id) ON DELETE CASCADE,
  version integer NOT NULL,
  content jsonb NOT NULL,
  checks jsonb NOT NULL DEFAULT '{}'::jsonb,
  critic jsonb,
  critic_error text,
  note text,
  edited_by text REFERENCES "user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (piece_id, version)
);

CREATE TABLE fix_library_versions (
  fix_id text NOT NULL,
  version integer NOT NULL,
  content jsonb NOT NULL,
  note text,
  edited_by text REFERENCES "user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (fix_id, version)
);

CREATE TABLE app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_by text REFERENCES "user"(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE lesson_contents
  ADD COLUMN outdated_after date;

ALTER TABLE manufacturer_domains
  ADD COLUMN note text,
  ADD COLUMN added_by text REFERENCES "user"(id) ON DELETE SET NULL,
  ADD COLUMN added_at timestamptz;

ALTER TABLE reports
  DROP CONSTRAINT IF EXISTS reports_target_type_check;
ALTER TABLE reports
  ADD CONSTRAINT reports_target_type_check
  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson', 'piece'));
