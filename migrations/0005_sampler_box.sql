ALTER TABLE products ADD COLUMN description TEXT NOT NULL DEFAULT '';

INSERT OR IGNORE INTO products (
  id, kind, name, weight_label, price_cents, description, contents_json, cut_mix_json, photo,
  inventory, status, sort_order, deposit_percent, deposit_cents
) VALUES (
  'sampler-box',
  'box',
  'Sampler Box',
  '~17 lbs',
  27700,
  'Try one of everything. About 17 lb with a package of every cut, so you can find your favorites before buying more.',
  '["2 lb ground beef","1 lb stew meat","2.5 lb chuck roast","2.5 lb round roast","1.5 lb short ribs","2.5 lb brisket piece","1.5 lb flank steak","1 lb sirloin steak","1 lb New York strip","1 lb ribeye","8 oz filet mignon"]',
  '[]',
  '/images/products/freezer-filler.webp',
  NULL,
  'available',
  5,
  NULL,
  NULL
);
