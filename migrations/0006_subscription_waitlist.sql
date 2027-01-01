CREATE TABLE IF NOT EXISTS subscription_waitlist (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL CHECK (plan IN ('monthly', 'commitment')),
  cuts_json TEXT NOT NULL,
  weight_lb REAL NOT NULL,
  monthly_cents INTEGER NOT NULL,
  notes TEXT NOT NULL DEFAULT ''
);
