-- ============================================================
-- LLYC Client Portal – Supabase Database Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- Enable UUID extension (already enabled on Supabase by default)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- 1. Profiles (linked to auth.users)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT UNIQUE NOT NULL,
  full_name   TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'viewer'
              CHECK (role IN ('admin', 'manager', 'accountant', 'viewer')),
  avatar_url  TEXT,
  company     TEXT NOT NULL DEFAULT 'LLYC Partners',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role, company)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'viewer'),
    COALESCE(NEW.raw_user_meta_data->>'company', 'LLYC Partners')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- 2. Vendors
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vendors (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  email           TEXT NOT NULL,
  phone           TEXT,
  address         TEXT,
  total_invoices  INT NOT NULL DEFAULT 0,
  total_amount    NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────
-- 3. Customers
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customers (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  address     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────
-- 4. Invoices
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoices (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  number         TEXT UNIQUE NOT NULL,
  vendor_id      UUID NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
  customer_id    UUID REFERENCES customers(id) ON DELETE SET NULL,
  status         TEXT NOT NULL DEFAULT 'draft'
                 CHECK (status IN ('draft','pending','approved','paid','overdue','disputed','cancelled')),
  amount         NUMERIC(12,2) NOT NULL,
  currency       TEXT NOT NULL DEFAULT 'USD',
  issue_date     DATE NOT NULL,
  due_date       DATE NOT NULL,
  paid_date      DATE,
  description    TEXT,
  approval_step  INT NOT NULL DEFAULT 0,
  tags           TEXT[] DEFAULT '{}',
  created_by     UUID NOT NULL REFERENCES profiles(id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_vendor ON invoices(vendor_id);
CREATE INDEX IF NOT EXISTS idx_invoices_created_by ON invoices(created_by);
CREATE INDEX IF NOT EXISTS idx_invoices_due_date ON invoices(due_date);

-- ─────────────────────────────────────────────────────────────
-- 5. Invoice Line Items
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoice_line_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id  UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity    NUMERIC(10,2) NOT NULL DEFAULT 1,
  unit_price  NUMERIC(12,2) NOT NULL,
  total       NUMERIC(12,2) NOT NULL,
  category    TEXT
);

CREATE INDEX IF NOT EXISTS idx_line_items_invoice ON invoice_line_items(invoice_id);

-- ─────────────────────────────────────────────────────────────
-- 6. Invoice Comments
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoice_comments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id  UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES profiles(id),
  text        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_comments_invoice ON invoice_comments(invoice_id);

-- ─────────────────────────────────────────────────────────────
-- 7. Documents
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  category      TEXT NOT NULL DEFAULT 'other'
                CHECK (category IN ('invoices','receipts','contracts','w9','tax','reports','other')),
  size          BIGINT NOT NULL DEFAULT 0,
  mime_type     TEXT NOT NULL DEFAULT 'application/octet-stream',
  storage_path  TEXT NOT NULL,
  uploaded_by   UUID NOT NULL REFERENCES profiles(id),
  status        TEXT NOT NULL DEFAULT 'processing'
                CHECK (status IN ('processing','ready','error')),
  ai_status     TEXT CHECK (ai_status IN ('pending','processing','complete','failed')),
  ai_insights   TEXT,
  tags          TEXT[] DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_documents_category ON documents(category);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_by ON documents(uploaded_by);

-- ─────────────────────────────────────────────────────────────
-- 8. Transactions
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id  UUID REFERENCES invoices(id) ON DELETE SET NULL,
  type        TEXT NOT NULL CHECK (type IN ('payment','refund','adjustment')),
  amount      NUMERIC(12,2) NOT NULL,
  currency    TEXT NOT NULL DEFAULT 'USD',
  description TEXT,
  reference   TEXT,
  date        DATE NOT NULL,
  created_by  UUID NOT NULL REFERENCES profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_invoice ON transactions(invoice_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);

-- ─────────────────────────────────────────────────────────────
-- 9. Notifications
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  message     TEXT NOT NULL,
  type        TEXT NOT NULL DEFAULT 'info'
              CHECK (type IN ('info','success','warning','error')),
  read        BOOLEAN NOT NULL DEFAULT false,
  link        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id) WHERE read = false;

-- ─────────────────────────────────────────────────────────────
-- 10. Activity Log
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_log (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type        TEXT NOT NULL CHECK (type IN ('invoice','payment','document','approval','system')),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  user_name   TEXT,
  icon        TEXT NOT NULL DEFAULT 'Activity',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_log(created_at DESC);

-- ─────────────────────────────────────────────────────────────
-- 11. User Settings
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_settings (
  user_id                UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  invoice_updates        BOOLEAN NOT NULL DEFAULT true,
  payment_alerts         BOOLEAN NOT NULL DEFAULT true,
  document_uploads       BOOLEAN NOT NULL DEFAULT true,
  approval_requests      BOOLEAN NOT NULL DEFAULT true,
  system_updates         BOOLEAN NOT NULL DEFAULT false,
  two_factor_enabled     BOOLEAN NOT NULL DEFAULT false,
  auto_approve_threshold NUMERIC(12,2) NOT NULL DEFAULT 5000,
  auto_categorize        BOOLEAN NOT NULL DEFAULT true,
  duplicate_detection    BOOLEAN NOT NULL DEFAULT true,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-create settings on profile creation
CREATE OR REPLACE FUNCTION handle_new_profile_settings()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_settings (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_created ON profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION handle_new_profile_settings();

-- ─────────────────────────────────────────────────────────────
-- 12. Row-Level Security (RLS)
-- ─────────────────────────────────────────────────────────────

-- Profiles: users can read all, but only update their own
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles: read all"  ON profiles FOR SELECT USING (true);
CREATE POLICY "Profiles: update own" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Vendors: all authenticated users can read
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Vendors: read all" ON vendors FOR SELECT TO authenticated USING (true);
CREATE POLICY "Vendors: insert" ON vendors FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Vendors: update" ON vendors FOR UPDATE TO authenticated USING (true);

-- Customers: all authenticated users can read
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers: read all" ON customers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Customers: insert" ON customers FOR INSERT TO authenticated WITH CHECK (true);

-- Invoices: authenticated users can CRUD
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Invoices: read all" ON invoices FOR SELECT TO authenticated USING (true);
CREATE POLICY "Invoices: insert" ON invoices FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Invoices: update" ON invoices FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Invoices: delete own" ON invoices FOR DELETE TO authenticated USING (auth.uid() = created_by);

-- Invoice line items: follow parent invoice
ALTER TABLE invoice_line_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Line items: read" ON invoice_line_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Line items: insert" ON invoice_line_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Line items: update" ON invoice_line_items FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Line items: delete" ON invoice_line_items FOR DELETE TO authenticated USING (true);

-- Invoice comments
ALTER TABLE invoice_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Comments: read" ON invoice_comments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Comments: insert" ON invoice_comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Documents
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Documents: read all" ON documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Documents: insert" ON documents FOR INSERT TO authenticated WITH CHECK (auth.uid() = uploaded_by);
CREATE POLICY "Documents: update own" ON documents FOR UPDATE TO authenticated USING (auth.uid() = uploaded_by);
CREATE POLICY "Documents: delete own" ON documents FOR DELETE TO authenticated USING (auth.uid() = uploaded_by);

-- Transactions
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Transactions: read" ON transactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Transactions: insert" ON transactions FOR INSERT TO authenticated WITH CHECK (true);

-- Notifications: users see only their own
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Notifications: own only" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Notifications: update own" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Notifications: insert" ON notifications FOR INSERT TO authenticated WITH CHECK (true);

-- Activity log: all authenticated users can read
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Activity: read all" ON activity_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "Activity: insert" ON activity_log FOR INSERT TO authenticated WITH CHECK (true);

-- User settings: own only
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Settings: read own" ON user_settings FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Settings: update own" ON user_settings FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Settings: insert own" ON user_settings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- 13. Enable Realtime on key tables
-- ─────────────────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE invoices;
ALTER PUBLICATION supabase_realtime ADD TABLE documents;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE activity_log;

-- ─────────────────────────────────────────────────────────────
-- 14. Updated-at trigger
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON user_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
