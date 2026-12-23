-- Task 27: two links that can only be made after the older task migrations.
-- On a new database 0027 runs before 0029 and 0064 (files run in name order);
-- on a database that already holds data those two were applied long ago. Files
-- that were already applied must never change, so this file does it for both.

ALTER TABLE fix_library_versions
  ADD CONSTRAINT fix_library_versions_fix_id_fk
  FOREIGN KEY (fix_id) REFERENCES fix_library(id) ON DELETE CASCADE;

ALTER TABLE reports
  DROP CONSTRAINT IF EXISTS reports_target_type_check;
ALTER TABLE reports
  ADD CONSTRAINT reports_target_type_check
  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson', 'piece'));
