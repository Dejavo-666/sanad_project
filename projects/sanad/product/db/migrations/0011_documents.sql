-- Task 11: Add document file storage key, MIME type, content hash, suggested metadata, and unreadable page tracking.

ALTER TABLE documents
  ADD COLUMN storage_key text,
  ADD COLUMN mime text,
  ADD COLUMN content_sha256 text,
  ADD COLUMN suggested_meta jsonb,
  ADD COLUMN unreadable_pages jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX documents_owner_sha256_idx ON documents (owner_id, content_sha256);
CREATE INDEX documents_owner_source_url_idx ON documents (owner_id, source_url);
