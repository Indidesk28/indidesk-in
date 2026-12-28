CREATE TABLE IF NOT EXISTS drafts (
  id TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'draft',
  revision INTEGER NOT NULL DEFAULT 1,
  scheduled_at TEXT,
  commit_sha TEXT,
  error TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS due_drafts ON drafts(state,scheduled_at);

CREATE TABLE IF NOT EXISTS admin_sessions (session_hash TEXT PRIMARY KEY, owner_id TEXT NOT NULL, expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS admin_sessions_expiry ON admin_sessions(expires_at);

CREATE TABLE IF NOT EXISTS admin_login_limits (bucket TEXT PRIMARY KEY, minute INTEGER NOT NULL, attempts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS admin_login_limits_minute ON admin_login_limits(minute);
