-- Spare Shop v2 tables. Safe to run more than once.
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, full_name TEXT, pass_hash TEXT NOT NULL, pass_salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff' CHECK(role IN('admin','staff')), active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS locations(id INTEGER PRIMARY KEY, rack TEXT NOT NULL DEFAULT '', shelf TEXT NOT NULL DEFAULT '', box TEXT NOT NULL DEFAULT '',
  UNIQUE(rack,shelf,box));
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, name TEXT NOT NULL, category_id INTEGER REFERENCES categories(id), brand TEXT,
  models TEXT, location_id INTEGER REFERENCES locations(id), qty INTEGER NOT NULL DEFAULT 0 CHECK(qty>=0), min_qty INTEGER NOT NULL DEFAULT 1,
  cost INTEGER NOT NULL DEFAULT 0, price INTEGER NOT NULL DEFAULT 0, mrp INTEGER NOT NULL DEFAULT 0, public INTEGER NOT NULL DEFAULT 1,
  photo_v INTEGER NOT NULL DEFAULT 0, search TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS products_loc ON products(location_id);
CREATE INDEX IF NOT EXISTS products_active ON products(active,name);
CREATE TABLE IF NOT EXISTS photos(product_id INTEGER PRIMARY KEY REFERENCES products(id), data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS parties(id INTEGER PRIMARY KEY, type TEXT NOT NULL CHECK(type IN('customer','supplier')), name TEXT NOT NULL, phone TEXT,
  UNIQUE(type,name));
CREATE TABLE IF NOT EXISTS sales(id INTEGER PRIMARY KEY, invoice TEXT UNIQUE NOT NULL, date TEXT NOT NULL, customer_id INTEGER REFERENCES parties(id),
  method TEXT NOT NULL, total INTEGER NOT NULL, cost_total INTEGER NOT NULL, paid INTEGER NOT NULL, user_id INTEGER, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS sale_items(id INTEGER PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES sales(id), product_id INTEGER NOT NULL REFERENCES products(id),
  name TEXT, qty INTEGER NOT NULL, price INTEGER NOT NULL, cost INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS purchases(id INTEGER PRIMARY KEY, invoice TEXT, date TEXT NOT NULL, supplier_id INTEGER NOT NULL REFERENCES parties(id),
  method TEXT NOT NULL, total INTEGER NOT NULL, paid INTEGER NOT NULL, user_id INTEGER, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS purchase_items(id INTEGER PRIMARY KEY, purchase_id INTEGER NOT NULL REFERENCES purchases(id), product_id INTEGER NOT NULL REFERENCES products(id),
  qty INTEGER NOT NULL, cost INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS payments(id INTEGER PRIMARY KEY, date TEXT NOT NULL, party_id INTEGER NOT NULL REFERENCES parties(id), amount INTEGER NOT NULL,
  method TEXT NOT NULL, note TEXT, user_id INTEGER);
CREATE TABLE IF NOT EXISTS expenses(id INTEGER PRIMARY KEY, date TEXT NOT NULL, category TEXT NOT NULL, amount INTEGER NOT NULL, method TEXT NOT NULL, note TEXT, user_id INTEGER);
CREATE TABLE IF NOT EXISTS moves(id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id), change INTEGER NOT NULL, reason TEXT NOT NULL,
  ref TEXT, user_id INTEGER, at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS enquiries(id INTEGER PRIMARY KEY, name TEXT, phone TEXT NOT NULL, message TEXT, product_id INTEGER, done INTEGER NOT NULL DEFAULT 0,
  at TEXT DEFAULT (datetime('now')));

INSERT OR IGNORE INTO categories(name) VALUES('Displays'),('Batteries'),('Back Panels'),('Charging Boards'),('Speakers'),('Flex Cables'),('Other Accessories'),('Other'),('Touch Glass'),('Display Frames'),('OCA Glass'),('Full Body Housing'),('Middle Frames'),('Charging Ports'),('Main Flex Cables'),('Power & Volume Flex'),('Back Cameras'),('Front Cameras'),('Camera Glass'),('Earpiece Speakers'),('Microphones'),('Vibrator Motors'),('Fingerprint Sensors'),('Buttons'),('SIM Trays'),('Antenna & Network Cables'),('Sensors'),('ICs & Chips'),('Motherboards'),('Tempered Glass'),('Pouches & Back Cases'),('Chargers & Adapters'),('Other Audio'),('Tools & Equipment'),('Repair Consumables'),('Keypad Phone Parts'),('Flip Covers'),('Camera Lens Protectors'),('Phone Skins & Wraps'),('Data Cables'),('Car Chargers'),('Wireless Chargers'),('Power Banks'),('Wired Earphones'),('Bluetooth Earbuds'),('Neckbands'),('Headphones'),('Bluetooth Speakers'),('Smart Watches'),('Watch Straps'),('Memory Cards'),('Pen Drives'),('OTG & Adapters'),('Card Readers'),('Mobile Holders & Stands'),('Car Mobile Holders'),('Selfie Sticks & Tripods'),('Ring Lights'),('Phone Cleaning Kits'),('Keypad Phone Batteries'),('Feature Phones');
INSERT OR IGNORE INTO settings VALUES('shop_name','AH Mobile Spare Parts'),('tagline','Original combos & genuine spares'),('phone',''),('whatsapp',''),('address',''),('show_price','1');
