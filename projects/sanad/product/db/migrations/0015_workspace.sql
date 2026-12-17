-- Workspace: link project photos to a guide step and keep progress queries fast.

ALTER TABLE project_uploads ADD COLUMN step_key text;

CREATE INDEX project_uploads_project_id_step_key_idx
  ON project_uploads(project_id, step_key);
