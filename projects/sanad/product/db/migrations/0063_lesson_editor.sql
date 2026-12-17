-- Task 63: Administrator lesson editor metadata on lesson content versions.

ALTER TABLE lesson_contents
  ADD COLUMN source text NOT NULL DEFAULT 'file'
    CHECK (source IN ('file', 'admin', 'ai_pictures')),
  ADD COLUMN edited_by text REFERENCES "user"(id) ON DELETE SET NULL,
  ADD COLUMN note text CHECK (note IS NULL OR char_length(note) <= 200);

CREATE INDEX lesson_contents_edited_by_idx ON lesson_contents(edited_by);
