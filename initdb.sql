CREATE TABLE links (
  code       VARCHAR(32)  PRIMARY KEY,
  url        TEXT         NOT NULL CHECK (char_length(url) <= 2048),
  is_custom  BOOLEAN      NOT NULL DEFAULT FALSE,
  clicks     INTEGER      NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT links_code_format CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$')
);

CREATE INDEX links_url_generated_idx ON links (url) WHERE NOT is_custom;