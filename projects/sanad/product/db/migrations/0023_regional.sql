-- Task 23: regional knowledge, suppliers, prices and guide translation.

-- Price notes need review status. The existing source column stores the shop name.
ALTER TABLE price_notes
  ADD COLUMN status text NOT NULL DEFAULT 'pending'
  CHECK (status IN ('pending', 'approved', 'rejected'));

CREATE TABLE supplier_searches (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  country text NOT NULL,
  city text,
  item text NOT NULL,
  query text NOT NULL,
  answer jsonb NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX supplier_searches_user_id_idx ON supplier_searches(user_id);
CREATE INDEX supplier_searches_expires_at_idx ON supplier_searches(expires_at);

CREATE TABLE region_reports (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  country text NOT NULL,
  statement_key text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX region_reports_user_id_idx ON region_reports(user_id);
