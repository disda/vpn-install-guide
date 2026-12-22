CREATE TABLE sub_links (
  key TEXT PRIMARY KEY NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  mihomo_url TEXT NOT NULL DEFAULT '',
  shadowrocket_url TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
) STRICT;
