-- Task 24: global search indexes, projects search vector and photo search tracking.

CREATE TABLE lesson_search (
  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  locale text NOT NULL CHECK (locale IN ('en', 'ar')),
  content_version integer NOT NULL,
  text text NOT NULL,
  search tsvector,
  embedding vector(768),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (lesson_id, locale)
);

CREATE INDEX lesson_search_search_gin_idx ON lesson_search USING gin (search);
CREATE INDEX lesson_search_embedding_hnsw_idx ON lesson_search USING hnsw (embedding vector_cosine_ops);

CREATE OR REPLACE FUNCTION sanad_search_normalize(input text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT lower(
    translate(
      coalesce(input, ''),
      E'\u0622\u0623\u0625\u0671\u0649\u0629\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9'
        || E'\u0610\u0611\u0612\u0613\u0614\u0615\u0616\u0617\u0618\u0619\u061A\u0640\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652\u0653\u0654\u0655\u0656\u0657\u0658\u0659\u065A\u065B\u065C\u065D\u065E\u065F\u0670\u06D6\u06D7\u06D8\u06D9\u06DA\u06DB\u06DC\u06DF\u06E0\u06E1\u06E2\u06E3\u06E4\u06E7\u06E8\u06EA\u06EB\u06EC\u06ED',
      E'\u0627\u0627\u0627\u0627\u064A\u0647'
        || '01234567890123456789'
    )
  )
$$;

ALTER TABLE projects
  ADD COLUMN search tsvector;

UPDATE projects
SET search = to_tsvector(
  'simple',
  sanad_search_normalize(coalesce(title, '') || ' ' || coalesce(goal, ''))
);

CREATE INDEX projects_search_gin_idx ON projects USING gin (search);

CREATE OR REPLACE FUNCTION projects_search_vector_update()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.search := to_tsvector(
    'simple',
    sanad_search_normalize(coalesce(NEW.title, '') || ' ' || coalesce(NEW.goal, ''))
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER projects_search_vector_trigger
  BEFORE INSERT OR UPDATE OF title, goal ON projects
  FOR EACH ROW EXECUTE FUNCTION projects_search_vector_update();

CREATE TABLE search_photos (
  upload_id text PRIMARY KEY REFERENCES uploads(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  understood jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX search_photos_user_id_idx ON search_photos(user_id);
CREATE INDEX search_photos_created_at_idx ON search_photos(created_at);
