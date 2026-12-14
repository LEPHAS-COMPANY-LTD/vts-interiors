-- ==============================================================
-- VTS Interiors — one-time database setup.
-- Paste this whole file into the Neon SQL Editor and click Run.
-- EDIT the email + password in the last block before running.
-- ==============================================================

-- VTS Interiors — database schema (Neon Postgres)
-- Run once:  npm run db:init   (or paste into the Neon SQL editor)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- People who can log in to manage the site.
CREATE TABLE IF NOT EXISTS admins (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner','admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Galleries the client creates: Interiors, Wardrobes, Kitchen Cabinets, Roofing…
CREATE TABLE IF NOT EXISTS categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  sort        INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Photos uploaded into a category (stored on Cloudinary).
CREATE TABLE IF NOT EXISTS photos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  image_url   TEXT NOT NULL,
  public_id   TEXT,              -- Cloudinary id, so it can be deleted
  caption     TEXT,
  sort        INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Single row of business details shown across the site.
CREATE TABLE IF NOT EXISTS site_settings (
  id            INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name TEXT,
  tagline       TEXT,
  about         TEXT,
  phone         TEXT,
  whatsapp      TEXT,
  email         TEXT,
  location      TEXT,
  instagram     TEXT,
  facebook      TEXT,
  tiktok        TEXT,
  twitter       TEXT,
  youtube       TEXT,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO site_settings (id, business_name, tagline, phone, whatsapp)
VALUES (1, 'VTS Interiors', 'Cozy, modern interiors', '0718692098', '254718692098')
ON CONFLICT (id) DO NOTHING;

-- Quotation requests / enquiries from visitors (so Dickson can reply on WhatsApp).
CREATE TABLE IF NOT EXISTS enquiries (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL,          -- the customer's WhatsApp number
  service    TEXT,                   -- which category/service they want
  message    TEXT,
  status     TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','done')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_date ON enquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_photos_category ON photos (category_id, sort);
CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories (sort);

-- ---- The owner login (EDIT the two values, keep the quotes) ----
INSERT INTO admins (email, name, password_hash, role)
VALUES (
  'dickson@example.com',                                 -- <-- login email
  'Dickson',
  crypt('change-this-password', gen_salt('bf', 12)),     -- <-- password
  'owner')
ON CONFLICT (email) DO UPDATE SET
  name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = EXCLUDED.role;
