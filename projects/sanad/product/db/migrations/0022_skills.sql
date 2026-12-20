-- Task 22: practical assessment submissions, review decisions and achievements.

ALTER TABLE practical_submissions
  DROP CONSTRAINT IF EXISTS practical_submissions_status_check;
ALTER TABLE practical_submissions
  ADD CONSTRAINT practical_submissions_status_check
  CHECK (status IN ('submitted', 'approved', 'returned', 'withdrawn'));

ALTER TABLE practical_submissions
  ADD COLUMN project_id text REFERENCES projects(id) ON DELETE SET NULL;
ALTER TABLE practical_submissions
  ADD COLUMN own_work_confirmed_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE practical_submissions
  ADD COLUMN precheck jsonb;
ALTER TABLE practical_submissions
  ADD COLUMN locale text NOT NULL DEFAULT 'en';
ALTER TABLE practical_submissions
  ADD COLUMN decided_at timestamptz;

CREATE INDEX practical_submissions_project_id_idx ON practical_submissions(project_id);

CREATE UNIQUE INDEX practical_submissions_one_submitted_uidx
  ON practical_submissions(task_id, user_id)
  WHERE status = 'submitted';

CREATE TABLE practical_reviews (
  id text PRIMARY KEY,
  submission_id text NOT NULL REFERENCES practical_submissions(id) ON DELETE CASCADE,
  reviewer_id text REFERENCES "user"(id) ON DELETE SET NULL,
  decision text NOT NULL CHECK (decision IN ('approved', 'returned', 'withdrawn')),
  marking jsonb NOT NULL DEFAULT '[]'::jsonb,
  feedback text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX practical_reviews_submission_id_idx ON practical_reviews(submission_id);
CREATE INDEX practical_reviews_reviewer_id_idx ON practical_reviews(reviewer_id);

ALTER TABLE achievements
  ADD COLUMN revoked_at timestamptz;
ALTER TABLE achievements
  ADD COLUMN "public" boolean NOT NULL DEFAULT true;

CREATE UNIQUE INDEX achievements_user_kind_ref_uidx
  ON achievements(user_id, kind, ref_id);
