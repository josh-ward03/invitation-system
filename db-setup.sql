-- Run this once in the Neon SQL editor to create the table
CREATE TABLE IF NOT EXISTS invitations (
  id              SERIAL PRIMARY KEY,
  email           TEXT    NOT NULL,
  code            TEXT    NOT NULL UNIQUE,
  custom_message  TEXT    DEFAULT '',
  invited_at      TEXT,
  link_clicked_at TEXT,
  code_entered_at TEXT,
  accepted_at     TEXT,
  status          TEXT    DEFAULT 'pending',
  reinvite_count  INTEGER DEFAULT 0
);
