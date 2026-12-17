-- Task 12: Track whether a project document fits the confirmed product and index search expiry.

ALTER TABLE project_documents
  ADD COLUMN fits boolean NOT NULL DEFAULT true;

CREATE INDEX manual_searches_expires_at_idx ON manual_searches (expires_at);
