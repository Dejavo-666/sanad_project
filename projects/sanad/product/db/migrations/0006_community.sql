-- Community profiles, posts, comments, reactions, bookmarks, follows, reports, and moderation decisions.

CREATE TABLE community_profiles (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  handle text NOT NULL UNIQUE,
  display_name text NOT NULL,
  bio text,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'public')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE posts (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  project_id text REFERENCES projects(id) ON DELETE SET NULL,
  kind text NOT NULL DEFAULT 'project' CHECK (kind IN ('project', 'tip', 'video', 'question')),
  title text NOT NULL,
  body text NOT NULL,
  category_slug text REFERENCES categories(slug) ON DELETE SET NULL,
  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
  media jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'limited', 'rejected', 'removed')),
  trust text NOT NULL DEFAULT 'community' CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX posts_user_id_idx ON posts(user_id);
CREATE INDEX posts_project_id_idx ON posts(project_id);
CREATE INDEX posts_category_slug_idx ON posts(category_slug);
CREATE INDEX posts_status_published_at_idx ON posts(status, published_at DESC);

CREATE TABLE comments (
  id text PRIMARY KEY,
  post_id text NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('pending', 'published', 'hidden', 'removed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX comments_post_id_idx ON comments(post_id);
CREATE INDEX comments_user_id_idx ON comments(user_id);

CREATE TABLE reactions (
  id text PRIMARY KEY,
  post_id text NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'helpful' CHECK (kind IN ('helpful', 'thanks', 'save')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX reactions_post_id_idx ON reactions(post_id);
CREATE INDEX reactions_user_id_idx ON reactions(user_id);
CREATE UNIQUE INDEX reactions_post_user_uidx ON reactions(post_id, user_id);

CREATE TABLE bookmarks (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  target_type text NOT NULL CHECK (target_type IN ('post', 'project', 'document', 'lesson', 'course')),
  target_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX bookmarks_user_id_idx ON bookmarks(user_id);
CREATE UNIQUE INDEX bookmarks_user_target_uidx
  ON bookmarks(user_id, target_type, target_id);

CREATE TABLE follows (
  id text PRIMARY KEY,
  follower_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  followed_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (follower_id <> followed_id)
);

CREATE INDEX follows_follower_id_idx ON follows(follower_id);
CREATE INDEX follows_followed_id_idx ON follows(followed_id);
CREATE UNIQUE INDEX follows_follower_followed_uidx
  ON follows(follower_id, followed_id);

CREATE TABLE reports (
  id text PRIMARY KEY,
  reporter_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  target_type text NOT NULL CHECK (target_type IN ('post', 'comment', 'profile')),
  target_id text NOT NULL,
  reason text NOT NULL,
  details text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX reports_reporter_id_idx ON reports(reporter_id);

CREATE TABLE moderation_decisions (
  id text PRIMARY KEY,
  target text NOT NULL,
  source text NOT NULL CHECK (source IN ('ai', 'human')),
  decision text NOT NULL CHECK (decision IN ('approve', 'limit', 'reject', 'remove')),
  reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
  reviewer_id text REFERENCES "user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX moderation_decisions_reviewer_id_idx ON moderation_decisions(reviewer_id);
