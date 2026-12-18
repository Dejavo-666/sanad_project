-- Task 21: Module tests (test-out) and lesson reports.

CREATE TABLE course_tests (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  course_id text NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
  question_refs jsonb NOT NULL DEFAULT '[]'::jsonb,
  score integer CHECK (score IS NULL OR (score >= 0 AND score <= 100)),
  passed boolean,
  created_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz
);

CREATE INDEX course_tests_user_id_idx ON course_tests(user_id);
CREATE INDEX course_tests_course_id_idx ON course_tests(course_id);
CREATE INDEX course_tests_user_course_idx ON course_tests(user_id, course_id);

ALTER TABLE reports
  DROP CONSTRAINT IF EXISTS reports_target_type_check;
ALTER TABLE reports
  ADD CONSTRAINT reports_target_type_check
  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson'));
