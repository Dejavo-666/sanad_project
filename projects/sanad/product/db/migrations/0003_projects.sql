-- Projects, project attachments/events, conversations/messages, identifications/measurements, project records, and farm designs.

CREATE TABLE projects (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  category_slug text REFERENCES categories(slug) ON DELETE SET NULL,
  title text NOT NULL,
  goal text,
  kind text NOT NULL DEFAULT 'repair' CHECK (kind IN ('repair', 'build', 'install', 'maintain', 'grow', 'create')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'identifying', 'ready', 'active', 'paused', 'completed', 'abandoned')),
  outcome text,
  outcome_notes text,
  rating integer CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
  current_step text,
  confirmed_identification_id text,
  active_guide_id text,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX projects_user_id_updated_at_idx ON projects(user_id, updated_at DESC);
CREATE INDEX projects_category_slug_idx ON projects(category_slug);
CREATE INDEX projects_confirmed_identification_id_idx ON projects(confirmed_identification_id);
CREATE INDEX projects_active_guide_id_idx ON projects(active_guide_id);

ALTER TABLE jobs
  ADD CONSTRAINT jobs_project_id_fkey
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;

ALTER TABLE ai_calls
  ADD CONSTRAINT ai_calls_project_id_fkey
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;

CREATE TABLE project_uploads (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  upload_id text NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
  role text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX project_uploads_project_id_idx ON project_uploads(project_id);
CREATE INDEX project_uploads_upload_id_idx ON project_uploads(upload_id);
CREATE UNIQUE INDEX project_uploads_project_upload_uidx
  ON project_uploads(project_id, upload_id);

CREATE TABLE project_events (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  type text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX project_events_project_id_idx ON project_events(project_id);

CREATE TABLE conversations (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  project_id text REFERENCES projects(id) ON DELETE CASCADE,
  title text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX conversations_user_id_idx ON conversations(user_id);
CREATE INDEX conversations_project_id_idx ON conversations(project_id);

CREATE TABLE messages (
  id text PRIMARY KEY,
  conversation_id text NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content jsonb NOT NULL,
  upload_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  step_key text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX messages_conversation_id_created_at_idx
  ON messages(conversation_id, created_at);

CREATE TABLE identifications (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  version integer NOT NULL DEFAULT 1,
  result jsonb NOT NULL,
  status text NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'confirmed', 'rejected')),
  confirmed_by_user_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX identifications_project_id_idx ON identifications(project_id);

ALTER TABLE projects
  ADD CONSTRAINT projects_confirmed_identification_id_fkey
  FOREIGN KEY (confirmed_identification_id) REFERENCES identifications(id) ON DELETE SET NULL;

CREATE TABLE measurements (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  value double precision NOT NULL,
  unit text NOT NULL,
  source text NOT NULL DEFAULT 'user' CHECK (source IN ('user', 'photo')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX measurements_project_id_idx ON measurements(project_id);

CREATE TABLE project_records (
  id text PRIMARY KEY,
  project_id text NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  summary jsonb NOT NULL,
  embedding vector(768),
  search tsvector,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX project_records_user_id_idx ON project_records(user_id);
CREATE INDEX project_records_search_gin_idx ON project_records USING gin (search);
CREATE INDEX project_records_embedding_hnsw_idx
  ON project_records USING hnsw (embedding vector_cosine_ops);

CREATE TABLE farm_designs (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  inputs jsonb NOT NULL,
  result jsonb NOT NULL,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX farm_designs_project_id_idx ON farm_designs(project_id);
