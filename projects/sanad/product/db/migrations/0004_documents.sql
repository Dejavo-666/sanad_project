-- Documents, manual searches, verified facts, guides, guide progress, checklists, and visuals.

CREATE TABLE manufacturer_domains (
  domain text PRIMARY KEY,
  manufacturer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE documents (
  id text PRIMARY KEY,
  owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  title text NOT NULL,
  publisher text,
  source_type text NOT NULL DEFAULT 'user' CHECK (source_type IN ('manufacturer', 'standard', 'professional', 'user')),
  source_url text,
  upload_id text REFERENCES uploads(id) ON DELETE SET NULL,
  models jsonb NOT NULL DEFAULT '[]'::jsonb,
  language text,
  pages integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'ready', 'failed')),
  error_code text,
  verified_by text REFERENCES "user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX documents_owner_id_idx ON documents(owner_id);
CREATE INDEX documents_upload_id_idx ON documents(upload_id);
CREATE INDEX documents_verified_by_idx ON documents(verified_by);

CREATE TABLE document_pages (
  id text PRIMARY KEY,
  document_id text NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  page integer NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX document_pages_document_id_idx ON document_pages(document_id);
CREATE UNIQUE INDEX document_pages_document_page_uidx
  ON document_pages(document_id, page);

CREATE TABLE document_chunks (
  id text PRIMARY KEY,
  document_id text NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  page_from integer NOT NULL,
  page_to integer NOT NULL,
  section text,
  text text NOT NULL,
  search tsvector,
  embedding vector(768),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX document_chunks_document_id_idx ON document_chunks(document_id);
CREATE INDEX document_chunks_search_gin_idx ON document_chunks USING gin (search);
CREATE INDEX document_chunks_embedding_hnsw_idx
  ON document_chunks USING hnsw (embedding vector_cosine_ops);

CREATE TABLE project_documents (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  document_id text NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX project_documents_project_id_idx ON project_documents(project_id);
CREATE INDEX project_documents_document_id_idx ON project_documents(document_id);
CREATE UNIQUE INDEX project_documents_project_document_uidx
  ON project_documents(project_id, document_id);

CREATE TABLE manual_searches (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  query text NOT NULL,
  answer jsonb NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX manual_searches_user_id_idx ON manual_searches(user_id);
CREATE INDEX manual_searches_project_id_idx ON manual_searches(project_id);

CREATE TABLE facts (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  document_id text REFERENCES documents(id) ON DELETE SET NULL,
  page integer,
  name text NOT NULL,
  value text NOT NULL,
  unit text NOT NULL DEFAULT '',
  quote text NOT NULL,
  trust text NOT NULL CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX facts_project_id_idx ON facts(project_id);
CREATE INDEX facts_document_id_idx ON facts(document_id);

CREATE TABLE guides (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  version integer NOT NULL DEFAULT 1,
  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
  content jsonb NOT NULL,
  risk_level text NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'caution', 'high', 'professional_only')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'ready', 'failed')),
  trust text NOT NULL DEFAULT 'general_ai' CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
  checks jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX guides_project_id_idx ON guides(project_id);

ALTER TABLE projects
  ADD CONSTRAINT projects_active_guide_id_fkey
  FOREIGN KEY (active_guide_id) REFERENCES guides(id) ON DELETE SET NULL;

CREATE TABLE guide_progress (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  guide_id text NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
  step_key text NOT NULL,
  status text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done', 'skipped')),
  note text,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX guide_progress_project_id_idx ON guide_progress(project_id);
CREATE INDEX guide_progress_guide_id_idx ON guide_progress(guide_id);
CREATE UNIQUE INDEX guide_progress_guide_step_uidx
  ON guide_progress(guide_id, step_key);

CREATE TABLE checklist_items (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  guide_id text NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('tool', 'material', 'safety', 'inspection')),
  item_key text NOT NULL,
  checked boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX checklist_items_project_id_idx ON checklist_items(project_id);
CREATE INDEX checklist_items_guide_id_idx ON checklist_items(guide_id);
CREATE UNIQUE INDEX checklist_items_guide_kind_key_uidx
  ON checklist_items(guide_id, kind, item_key);

CREATE TABLE visuals (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  guide_id text REFERENCES guides(id) ON DELETE CASCADE,
  step_key text,
  kind text NOT NULL CHECK (kind IN ('annotated_photo', 'diagram', 'illustration', 'manual_page')),
  upload_id text REFERENCES uploads(id) ON DELETE SET NULL,
  spec jsonb NOT NULL DEFAULT '{}'::jsonb,
  label text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX visuals_project_id_idx ON visuals(project_id);
CREATE INDEX visuals_guide_id_idx ON visuals(guide_id);
CREATE INDEX visuals_upload_id_idx ON visuals(upload_id);
