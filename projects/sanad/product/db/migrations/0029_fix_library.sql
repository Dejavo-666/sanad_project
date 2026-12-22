-- Shared fix library: sanitized fixes, uses/outcomes, profile sharing flag, and fix reports.

CREATE TABLE fix_library (
  id text PRIMARY KEY,
  category_slug text,
  product_type text NOT NULL,
  manufacturer text,
  model_key text,
  fault_key text NOT NULL,
  symptoms jsonb NOT NULL DEFAULT '[]'::jsonb,
  topics jsonb NOT NULL DEFAULT '[]'::jsonb,
  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
  content jsonb NOT NULL,
  risk_level text NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'caution', 'high', 'professional_only')),
  trust text NOT NULL DEFAULT 'general_ai' CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
  source_user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  source_guide_id text REFERENCES guides(id) ON DELETE SET NULL,
  uses integer NOT NULL DEFAULT 0,
  solved integer NOT NULL DEFAULT 0,
  not_solved integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'hidden', 'review')),
  embedding vector(768),
  search tsvector,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fix_library_category_slug_idx ON fix_library(category_slug);
CREATE INDEX fix_library_status_idx ON fix_library(status);
CREATE INDEX fix_library_category_status_idx ON fix_library(category_slug, status);
CREATE INDEX fix_library_model_key_idx ON fix_library(model_key);
CREATE INDEX fix_library_source_user_id_idx ON fix_library(source_user_id);
CREATE INDEX fix_library_source_guide_id_idx ON fix_library(source_guide_id);
CREATE INDEX fix_library_search_gin_idx ON fix_library USING gin (search);
CREATE INDEX fix_library_embedding_hnsw_idx ON fix_library USING hnsw (embedding vector_cosine_ops);

-- Task 27's fix_library_versions table is created in 0027_studio_plans.sql,
-- before fix_library exists; attach its cascade foreign key now.
ALTER TABLE fix_library_versions
  ADD CONSTRAINT fix_library_versions_fix_id_fk
  FOREIGN KEY (fix_id) REFERENCES fix_library(id) ON DELETE CASCADE;

CREATE TABLE fix_library_uses (
  id text PRIMARY KEY,
  fix_id text NOT NULL REFERENCES fix_library(id) ON DELETE CASCADE,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  guide_id text REFERENCES guides(id) ON DELETE SET NULL,
  outcome text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fix_library_uses_fix_id_idx ON fix_library_uses(fix_id);
CREATE INDEX fix_library_uses_project_id_idx ON fix_library_uses(project_id);
CREATE INDEX fix_library_uses_guide_id_idx ON fix_library_uses(guide_id);
CREATE UNIQUE INDEX fix_library_uses_fix_guide_uidx
  ON fix_library_uses(fix_id, guide_id);

ALTER TABLE user_profiles
  ADD COLUMN share_fixes boolean NOT NULL DEFAULT true;

ALTER TABLE reports
  DROP CONSTRAINT IF EXISTS reports_target_type_check;
ALTER TABLE reports
  ADD CONSTRAINT reports_target_type_check
  CHECK (target_type IN ('post', 'comment', 'profile', 'fix'));
