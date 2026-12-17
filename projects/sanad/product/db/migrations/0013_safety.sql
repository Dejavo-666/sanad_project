-- Task 13: Safety checklist items exist before a guide is written.
-- Safety requirements are stored with kind = 'safety' and guide_id = NULL.

ALTER TABLE checklist_items
  ALTER COLUMN guide_id DROP NOT NULL;

CREATE UNIQUE INDEX checklist_items_project_kind_key_no_guide_uidx
  ON checklist_items(project_id, kind, item_key)
  WHERE guide_id IS NULL;
