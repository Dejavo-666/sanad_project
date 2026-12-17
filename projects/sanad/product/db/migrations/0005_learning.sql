-- Academy (courses, lessons, quizzes, practical assessments, achievements) and regional data (suppliers, price notes).

CREATE TABLE courses (
  id text PRIMARY KEY,
  category_slug text NOT NULL REFERENCES categories(slug) ON DELETE RESTRICT,
  level integer NOT NULL CHECK (level BETWEEN 1 AND 4),
  slug text NOT NULL UNIQUE,
  title jsonb NOT NULL,
  summary jsonb NOT NULL,
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX courses_category_slug_idx ON courses(category_slug);

CREATE TABLE lessons (
  id text PRIMARY KEY,
  course_id text NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  sort integer NOT NULL DEFAULT 0,
  title jsonb NOT NULL,
  objectives jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX lessons_course_id_idx ON lessons(course_id);

CREATE TABLE lesson_contents (
  id text PRIMARY KEY,
  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  locale text NOT NULL CHECK (locale IN ('en', 'ar')),
  version integer NOT NULL DEFAULT 1,
  content jsonb NOT NULL,
  trust text NOT NULL DEFAULT 'general_ai' CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'rejected')),
  reviewed_by text REFERENCES "user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX lesson_contents_lesson_id_idx ON lesson_contents(lesson_id);
CREATE INDEX lesson_contents_reviewed_by_idx ON lesson_contents(reviewed_by);
CREATE UNIQUE INDEX lesson_contents_lesson_locale_version_uidx
  ON lesson_contents(lesson_id, locale, version);

CREATE TABLE lesson_progress (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX lesson_progress_user_id_idx ON lesson_progress(user_id);
CREATE INDEX lesson_progress_lesson_id_idx ON lesson_progress(lesson_id);
CREATE UNIQUE INDEX lesson_progress_user_lesson_uidx
  ON lesson_progress(user_id, lesson_id);

CREATE TABLE quiz_attempts (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  score integer NOT NULL,
  passed boolean NOT NULL DEFAULT false,
  answers jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX quiz_attempts_user_id_idx ON quiz_attempts(user_id);
CREATE INDEX quiz_attempts_lesson_id_idx ON quiz_attempts(lesson_id);

CREATE TABLE practical_tasks (
  id text PRIMARY KEY,
  course_id text NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title jsonb NOT NULL,
  instructions jsonb NOT NULL,
  rubric jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX practical_tasks_course_id_idx ON practical_tasks(course_id);

CREATE TABLE practical_submissions (
  id text PRIMARY KEY,
  task_id text NOT NULL REFERENCES practical_tasks(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  upload_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'returned')),
  reviewer_id text REFERENCES "user"(id) ON DELETE SET NULL,
  feedback text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX practical_submissions_task_id_idx ON practical_submissions(task_id);
CREATE INDEX practical_submissions_user_id_idx ON practical_submissions(user_id);
CREATE INDEX practical_submissions_reviewer_id_idx ON practical_submissions(reviewer_id);

CREATE TABLE achievements (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('lesson', 'course', 'practical', 'skill', 'certificate')),
  ref_id text NOT NULL,
  public_code text UNIQUE,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX achievements_user_id_idx ON achievements(user_id);

CREATE TABLE suppliers (
  id text PRIMARY KEY,
  country text NOT NULL,
  city text,
  name text NOT NULL,
  categories jsonb NOT NULL DEFAULT '[]'::jsonb,
  url text,
  phone text,
  added_by text REFERENCES "user"(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX suppliers_added_by_idx ON suppliers(added_by);
CREATE INDEX suppliers_country_idx ON suppliers(country);

CREATE TABLE price_notes (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  country text NOT NULL,
  item text NOT NULL,
  amount integer NOT NULL,
  currency text NOT NULL,
  source text,
  noted_on timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX price_notes_user_id_idx ON price_notes(user_id);
CREATE INDEX price_notes_country_idx ON price_notes(country);
