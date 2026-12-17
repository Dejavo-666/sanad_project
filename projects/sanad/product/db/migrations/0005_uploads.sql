-- Task 05: Store PDF page counts on uploads.

ALTER TABLE uploads
  ADD COLUMN pages integer;
