-- Core tables: plans, Better Auth accounts, user profiles, categories, shared infrastructure, usage counters, and audit log.

CREATE TABLE plans (
  id text PRIMARY KEY,
  name jsonb NOT NULL,
  limits jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "user" (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  email_verified boolean NOT NULL DEFAULT false,
  image text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE session (
  id text PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  token text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);

CREATE INDEX session_user_id_idx ON session(user_id);

CREATE TABLE account (
  id text PRIMARY KEY,
  account_id text NOT NULL,
  provider_id text NOT NULL,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  access_token text,
  refresh_token text,
  id_token text,
  access_token_expires_at timestamptz,
  refresh_token_expires_at timestamptz,
  scope text,
  password text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX account_user_id_idx ON account(user_id);

CREATE TABLE verification (
  id text PRIMARY KEY,
  identifier text NOT NULL,
  value text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX verification_identifier_idx ON verification(identifier);

CREATE TABLE user_profiles (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'reviewer', 'admin')),
  country text,
  city text,
  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
  units text NOT NULL DEFAULT 'metric' CHECK (units IN ('metric', 'imperial')),
  currency text NOT NULL DEFAULT 'USD',
  experience text NOT NULL DEFAULT 'beginner' CHECK (experience IN ('beginner', 'intermediate', 'advanced')),
  adult_confirmed_at timestamptz,
  onboarded_at timestamptz,
  plan_id text DEFAULT 'free' REFERENCES plans(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX user_profiles_plan_id_idx ON user_profiles(plan_id);

CREATE TABLE categories (
  slug text PRIMARY KEY,
  parent_slug text REFERENCES categories(slug) ON DELETE SET NULL,
  icon text NOT NULL,
  name jsonb NOT NULL,
  description jsonb NOT NULL,
  sort integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX categories_parent_slug_idx ON categories(parent_slug);

CREATE TABLE uploads (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('image', 'document', 'audio', 'video')),
  mime text NOT NULL,
  size integer NOT NULL,
  storage_key text NOT NULL,
  thumb_key text,
  original_name text NOT NULL,
  width integer,
  height integer,
  duration_s integer,
  sha256 text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX uploads_user_id_idx ON uploads(user_id);

CREATE TABLE jobs (
  id text PRIMARY KEY,
  type text NOT NULL,
  user_id text REFERENCES "user"(id) ON DELETE CASCADE,
  project_id text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'done', 'failed')),
  progress integer NOT NULL DEFAULT 0,
  stage_key text,
  result jsonb,
  error_code text,
  dedupe_key text,
  attempts integer NOT NULL DEFAULT 0,
  locked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX jobs_user_id_idx ON jobs(user_id);
CREATE INDEX jobs_project_id_idx ON jobs(project_id);
CREATE INDEX jobs_status_created_at_idx ON jobs(status, created_at);
CREATE UNIQUE INDEX jobs_dedupe_key_active_uidx
  ON jobs(dedupe_key)
  WHERE status IN ('queued', 'running') AND dedupe_key IS NOT NULL;

CREATE TABLE ai_calls (
  id text PRIMARY KEY,
  user_id text REFERENCES "user"(id) ON DELETE SET NULL,
  project_id text,
  purpose text NOT NULL,
  model text NOT NULL,
  input_tokens integer NOT NULL DEFAULT 0,
  output_tokens integer NOT NULL DEFAULT 0,
  images integer NOT NULL DEFAULT 0,
  searches integer NOT NULL DEFAULT 0,
  cost_micros integer NOT NULL DEFAULT 0,
  ok boolean NOT NULL DEFAULT true,
  error text,
  ms integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ai_calls_user_id_idx ON ai_calls(user_id);
CREATE INDEX ai_calls_project_id_idx ON ai_calls(project_id);
CREATE INDEX ai_calls_created_at_idx ON ai_calls(created_at);

CREATE TABLE rate_limits (
  key text NOT NULL,
  window_start timestamptz NOT NULL,
  count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (key, window_start)
);

CREATE TABLE usage_counters (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  metric text NOT NULL,
  period text NOT NULL,
  used integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX usage_counters_user_id_idx ON usage_counters(user_id);
CREATE UNIQUE INDEX usage_counters_user_metric_period_uidx
  ON usage_counters(user_id, metric, period);

CREATE TABLE audit_log (
  id text PRIMARY KEY,
  actor_id text REFERENCES "user"(id) ON DELETE SET NULL,
  action text NOT NULL,
  target text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX audit_log_actor_id_idx ON audit_log(actor_id);
CREATE INDEX audit_log_created_at_idx ON audit_log(created_at);
