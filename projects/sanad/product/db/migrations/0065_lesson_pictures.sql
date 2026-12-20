-- Task 64: Pictures imported from the committed lesson picture files.

CREATE TABLE lesson_picture_files (
  file_sha256 text PRIMARY KEY,
  upload_id text NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
  lesson_slug text NOT NULL,
  slot text NOT NULL,
  brief_hash text NOT NULL,
  imported_by text REFERENCES "user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX lesson_picture_files_lesson_brief_idx
  ON lesson_picture_files (lesson_slug, brief_hash);
