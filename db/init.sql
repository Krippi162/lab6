-- Виконується лише при першому запуску контейнера з порожнім томом
CREATE TABLE IF NOT EXISTS links (
    code       VARCHAR(32)   PRIMARY KEY
               CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$'),
    url        VARCHAR(2048) NOT NULL
               CHECK (url ~* '^https?://'),
    clicks     INTEGER       NOT NULL DEFAULT 0 CHECK (clicks >= 0),
    created_at TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS links_created_at_idx ON links (created_at DESC);
