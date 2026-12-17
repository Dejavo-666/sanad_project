-- Task 04: Add optional category interests to user profiles.

ALTER TABLE user_profiles
  ADD COLUMN interests jsonb NOT NULL DEFAULT '[]'::jsonb;
