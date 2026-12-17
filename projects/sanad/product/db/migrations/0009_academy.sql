-- Task 09: Add lesson prerequisites, estimated minutes, and per-block reading progress.

ALTER TABLE lessons
  ADD COLUMN requires jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN minutes integer;

ALTER TABLE lesson_progress
  ADD COLUMN reached_blocks jsonb NOT NULL DEFAULT '[]'::jsonb;
