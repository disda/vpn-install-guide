ALTER TABLE sub_links ADD COLUMN traffic_total INTEGER;
ALTER TABLE sub_links ADD COLUMN traffic_download INTEGER;
ALTER TABLE sub_links ADD COLUMN traffic_expire INTEGER;
ALTER TABLE sub_links ADD COLUMN traffic_checked_at INTEGER;

CREATE TABLE sub_grants (
  key TEXT PRIMARY KEY NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  account_key TEXT NOT NULL,
  months INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  disabled INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
) STRICT;

CREATE INDEX sub_grants_account ON sub_grants (account_key);
CREATE INDEX sub_grants_expiry ON sub_grants (expires_at);
