-- Records memory: hidden records stay with the project, and maintenance reminders keep a due date per guide item.

ALTER TABLE project_records
  ADD COLUMN hidden boolean NOT NULL DEFAULT false;

CREATE INDEX project_records_user_id_hidden_idx
  ON project_records(user_id, hidden);

CREATE TABLE maintenance_reminders (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  item_key text NOT NULL,
  text text NOT NULL,
  due_date text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX maintenance_reminders_user_id_due_date_idx
  ON maintenance_reminders(user_id, due_date);
CREATE INDEX maintenance_reminders_project_id_idx
  ON maintenance_reminders(project_id);
CREATE UNIQUE INDEX maintenance_reminders_project_item_uidx
  ON maintenance_reminders(project_id, item_key);
