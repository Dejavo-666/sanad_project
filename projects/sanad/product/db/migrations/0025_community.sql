-- Community sharing: profile visibility values, post snapshots/videos/progress,
-- reply threads, post media copies, and user blocks.

ALTER TABLE community_profiles
  DROP CONSTRAINT IF EXISTS community_profiles_visibility_check;

UPDATE community_profiles
SET visibility = CASE
  WHEN visibility = 'public' THEN 'everyone'
  WHEN visibility = 'private' THEN 'nobody'
  ELSE visibility
END;

ALTER TABLE community_profiles
  ALTER COLUMN visibility SET DEFAULT 'everyone';

ALTER TABLE community_profiles
  ADD CONSTRAINT community_profiles_visibility_check
  CHECK (visibility IN ('everyone', 'followers', 'nobody'));

ALTER TABLE community_profiles
  ADD COLUMN seen_at timestamptz;

ALTER TABLE posts
  DROP CONSTRAINT IF EXISTS posts_kind_check;

UPDATE posts SET kind = 'tip' WHERE kind = 'question';

ALTER TABLE posts
  ADD CONSTRAINT posts_kind_check
  CHECK (kind IN ('project', 'video', 'tip', 'progress'));

ALTER TABLE posts
  ADD COLUMN audience text NOT NULL DEFAULT 'everyone'
    CHECK (audience IN ('everyone', 'followers')),
  ADD COLUMN parent_post_id text REFERENCES posts(id) ON DELETE CASCADE,
  ADD COLUMN share jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN video_description text;

CREATE INDEX posts_parent_post_id_idx ON posts(parent_post_id);

ALTER TABLE comments
  ADD COLUMN parent_comment_id text REFERENCES comments(id) ON DELETE CASCADE;

CREATE INDEX comments_parent_comment_id_idx ON comments(parent_comment_id);

CREATE TABLE community_post_media (
  id text PRIMARY KEY,
  post_id text NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  upload_id text NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('before', 'after', 'video', 'poster')),
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX community_post_media_post_upload_uidx
  ON community_post_media(post_id, upload_id);
CREATE INDEX community_post_media_upload_id_idx
  ON community_post_media(upload_id);
CREATE INDEX community_post_media_post_id_idx
  ON community_post_media(post_id);

CREATE TABLE blocks (
  id text PRIMARY KEY,
  blocker_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  blocked_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (blocker_id <> blocked_id)
);

CREATE UNIQUE INDEX blocks_blocker_blocked_uidx
  ON blocks(blocker_id, blocked_id);
CREATE INDEX blocks_blocked_id_idx ON blocks(blocked_id);
CREATE INDEX blocks_blocker_id_idx ON blocks(blocker_id);
