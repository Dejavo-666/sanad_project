-- Visuals: allow shared tool pictures (project_id null) and a unique name key.

ALTER TABLE visuals ALTER COLUMN project_id DROP NOT NULL;
ALTER TABLE visuals ADD COLUMN name_key text;

CREATE UNIQUE INDEX visuals_name_key_uidx ON visuals(name_key);
CREATE INDEX visuals_guide_step_key_idx ON visuals(guide_id, step_key);
