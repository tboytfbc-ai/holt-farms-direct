CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('box', 'share')),
  name TEXT NOT NULL,
  weight_label TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  contents_json TEXT NOT NULL,
  cut_mix_json TEXT NOT NULL DEFAULT '[]',
  photo TEXT NOT NULL,
  inventory INTEGER,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold_out', 'preorder')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  deposit_percent INTEGER,
  deposit_cents INTEGER
);

CREATE TABLE IF NOT EXISTS cuts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold_out', 'preorder')),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS freezers (
  id TEXT PRIMARY KEY,
  share_id TEXT NOT NULL,
  name TEXT NOT NULL,
  size_cu_ft REAL NOT NULL,
  price_cents INTEGER,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold_out', 'preorder'))
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  zip TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  handoff TEXT NOT NULL,
  items_json TEXT NOT NULL,
  freezer_requested INTEGER NOT NULL DEFAULT 0,
  freezer_quote INTEGER NOT NULL DEFAULT 0,
  estimated_cents INTEGER,
  checkout_cents INTEGER NOT NULL DEFAULT 0,
  amount_paid_cents INTEGER NOT NULL DEFAULT 0,
  balance_due_cents INTEGER NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  stripe_session_id TEXT,
  balance_paid_method TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'fulfilled', 'canceled'))
);

CREATE TABLE IF NOT EXISTS admin_login_attempts (
  ip TEXT NOT NULL,
  attempted_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at);
CREATE INDEX IF NOT EXISTS idx_login_attempts_ip ON admin_login_attempts (ip, attempted_at);

INSERT OR IGNORE INTO products (id, kind, name, weight_label, price_cents, contents_json, cut_mix_json, photo, inventory, status, sort_order, deposit_percent, deposit_cents) VALUES
  ('starter-box', 'box', 'Starter Box', '5 lbs', 4900, '["5 lbs ground beef"]', '[]', '/images/products/starter-box.webp', NULL, 'available', 10, NULL, NULL),
  ('hamburger-box', 'box', 'Hamburger Box', '10 lbs', 9500, '["10 lbs ground beef"]', '[]', '/images/products/hamburger-box.webp', NULL, 'available', 20, NULL, NULL),
  ('family-box', 'box', 'Family Box', '15 lbs', 17900, '["10 lbs ground beef","3 lbs roasts","2 lbs steaks"]', '[]', '/images/products/family-box.webp', NULL, 'available', 30, NULL, NULL),
  ('grill-masters-box', 'box', 'Grill Master''s Box', '15 lbs', 24900, '["7 lbs ground beef","8 lbs assorted steaks"]', '[]', '/images/products/grill-masters-box.webp', NULL, 'available', 40, NULL, NULL),
  ('freezer-filler', 'box', 'Freezer Filler', '30 lbs', 37900, '["18 lbs ground beef","6 lbs roasts","4 lbs steaks","2 lbs specialty cuts"]', '[]', '/images/products/freezer-filler.webp', NULL, 'available', 50, NULL, NULL),
  ('homestead-box', 'box', 'Homestead Box', '60 lbs', 75900, '["30 lbs ground beef","12 lbs steaks","12 lbs roasts","6 lbs specialty cuts"]', '[]', '/images/products/homestead-box.webp', NULL, 'available', 60, NULL, NULL),
  ('quarter', 'share', 'Quarter Beef', '~125 lbs', 162500, '["Approximate cut mix for a quarter share"]', '[{"label":"Ground beef","amount":"58 lb"},{"label":"Assorted steaks","amount":"29 lb"},{"label":"Roasts","amount":"24 lb"},{"label":"Stew beef","amount":"14 lb"}]', '/images/products/quarter.webp', NULL, 'available', 110, 20, 32500),
  ('half', 'share', 'Half Beef', '~250 lbs', 325000, '["Approximate cut mix for a half share"]', '[{"label":"Ground beef","amount":"116 lb"},{"label":"Assorted steaks","amount":"58 lb"},{"label":"Roasts","amount":"48 lb"},{"label":"Stew beef","amount":"28 lb"}]', '/images/products/half.webp', NULL, 'available', 120, 20, 65000),
  ('three-quarter', 'share', 'Three-Quarter Beef', '~375 lbs', 487500, '["Approximate cut mix for a three-quarter share"]', '[{"label":"Ground beef","amount":"174 lb"},{"label":"Assorted steaks","amount":"87 lb"},{"label":"Roasts","amount":"72 lb"},{"label":"Stew beef","amount":"42 lb"}]', '/images/products/three-quarter.webp', NULL, 'available', 130, 20, 97500),
  ('whole', 'share', 'Whole Beef', '~500 lbs', 625000, '["Approximate cut mix for a whole share"]', '[{"label":"Ground beef","amount":"232 lb"},{"label":"Assorted steaks","amount":"116 lb"},{"label":"Roasts","amount":"96 lb"},{"label":"Stew beef","amount":"56 lb"}]', '/images/products/whole.webp', NULL, 'available', 140, 20, 125000);

INSERT OR IGNORE INTO cuts (id, name, price_cents, status, sort_order) VALUES
  ('ground-beef', 'Ground beef', 999, 'available', 10),
  ('stew-meat', 'Stew meat', 1199, 'available', 20),
  ('chuck-roast', 'Chuck roast', 1299, 'available', 30),
  ('round-roast', 'Round roast', 1299, 'available', 40),
  ('short-ribs', 'Short ribs', 1399, 'available', 50),
  ('brisket', 'Brisket', 1499, 'available', 60),
  ('flank-steak', 'Flank steak', 1899, 'available', 70),
  ('sirloin-steak', 'Sirloin steak', 1999, 'available', 80),
  ('new-york-strip', 'New York strip', 2599, 'available', 90),
  ('ribeye', 'Ribeye', 2999, 'available', 100),
  ('filet-mignon', 'Filet mignon', 3499, 'available', 110);

INSERT OR IGNORE INTO freezers (id, share_id, name, size_cu_ft, price_cents, status) VALUES
  ('freezer-quarter', 'quarter', 'Quarter freezer', 5, NULL, 'available'),
  ('freezer-half', 'half', 'Half freezer', 10, NULL, 'available'),
  ('freezer-three-quarter', 'three-quarter', 'Three-quarter freezer', 15, NULL, 'available'),
  ('freezer-whole', 'whole', 'Whole freezer', 20, NULL, 'available');
