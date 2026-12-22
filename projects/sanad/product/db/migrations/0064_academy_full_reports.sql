-- Task 21: Keep the lesson target type allowed after 0029_fix_library.sql.
-- Task 27: also keep the studio content piece target type allowed.

ALTER TABLE reports
  DROP CONSTRAINT IF EXISTS reports_target_type_check;
ALTER TABLE reports
  ADD CONSTRAINT reports_target_type_check
  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson', 'piece'));
