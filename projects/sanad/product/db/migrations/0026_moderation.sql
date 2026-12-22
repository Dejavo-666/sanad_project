-- Task 26: moderation cases, notices, reports deduplication, post/comment versions,
-- verification fields and community-rules acceptance.

ALTER TABLE posts
  ADD COLUMN version integer NOT NULL DEFAULT 1,
  ADD COLUMN held_at timestamptz,
  ADD COLUMN moderation_reason jsonb,
  ADD COLUMN review_requested_at timestamptz,
  ADD COLUMN verified_at timestamptz,
  ADD COLUMN verified_by text REFERENCES "user"(id) ON DELETE SET NULL,
  ADD COLUMN verified_hash text;

CREATE INDEX posts_held_at_idx ON posts(held_at);

ALTER TABLE comments
  ADD COLUMN version integer NOT NULL DEFAULT 1,
  ADD COLUMN moderation_reason jsonb,
  ADD COLUMN review_requested_at timestamptz;

ALTER TABLE community_profiles
  ADD COLUMN sharing_suspended_until timestamptz,
  ADD COLUMN rules_accepted_at timestamptz,
  ADD COLUMN rules_version integer;

-- Keep only the earliest report per reporter, target type and target before
-- adding the unique index.
DELETE FROM reports a
USING reports b
WHERE a.reporter_id = b.reporter_id
  AND a.target_type = b.target_type
  AND a.target_id = b.target_id
  AND (
    a.created_at > b.created_at
    OR (a.created_at = b.created_at AND a.id > b.id)
  );

CREATE UNIQUE INDEX reports_reporter_target_uidx
  ON reports(reporter_id, target_type, target_id);
CREATE INDEX reports_target_idx ON reports(target_type, target_id);

CREATE TABLE moderation_cases (
  id text PRIMARY KEY,
  target_type text NOT NULL CHECK (target_type IN ('post', 'comment', 'lesson', 'fix')),
  target_id text NOT NULL,
  version integer NOT NULL,
  author_id text REFERENCES "user"(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'checking' CHECK (status IN ('checking', 'waiting', 'done')),
  trigger text NOT NULL CHECK (trigger IN ('submitted', 'edited', 'reports', 'review_request')),
  quick jsonb NOT NULL DEFAULT '{}'::jsonb,
  ai jsonb,
  ai_error text,
  outcome text CHECK (outcome IN ('published', 'limited', 'rejected', 'removed', 'waiting')),
  reason jsonb,
  decided_by text REFERENCES "user"(id) ON DELETE SET NULL,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX moderation_cases_target_version_trigger_uidx
  ON moderation_cases(target_type, target_id, version, trigger);
CREATE INDEX moderation_cases_status_created_at_idx
  ON moderation_cases(status, created_at);
CREATE INDEX moderation_cases_author_id_idx ON moderation_cases(author_id);

ALTER TABLE moderation_decisions
  ADD COLUMN case_id text REFERENCES moderation_cases(id) ON DELETE SET NULL,
  ADD COLUMN target_type text,
  ADD COLUMN target_id text,
  ADD COLUMN note text,
  ADD COLUMN until timestamptz;

UPDATE moderation_decisions
SET target_type = split_part(target, ':', 1),
    target_id = substring(target from position(':' in target) + 1)
WHERE position(':' in target) > 0;

ALTER TABLE moderation_decisions
  DROP CONSTRAINT IF EXISTS moderation_decisions_decision_check;
ALTER TABLE moderation_decisions
  ADD CONSTRAINT moderation_decisions_decision_check
  CHECK (decision IN (
    'approve', 'limit', 'reject', 'remove', 'hold', 'release',
    'warn', 'suspend', 'dismiss', 'verify', 'unverify'
  ));

CREATE TABLE moderation_notices (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('warning', 'suspension', 'decision')),
  reason text NOT NULL,
  until timestamptz,
  target text,
  created_at timestamptz NOT NULL DEFAULT now(),
  seen_at timestamptz
);

CREATE INDEX moderation_notices_user_seen_idx
  ON moderation_notices(user_id, seen_at);
