-- ============================================================
-- LLYC Client Portal – Seed Data
-- Run this AFTER schema.sql and AFTER creating a user via auth
-- Replace <USER_UUID> with the actual auth.users ID of the test user
-- ============================================================

-- ─────────────────────────────────────────────────────────────
-- To get your user UUID after signing up, run:
--   SELECT id FROM auth.users WHERE email = 'client@llyc.net';
-- Then replace every occurrence of <USER_UUID> below.
-- Or use this dynamic approach (uncomment and run separately):
-- ─────────────────────────────────────────────────────────────

DO $$
DECLARE
  uid UUID;
BEGIN
  -- Get the first user (or specify email)
  SELECT id INTO uid FROM auth.users ORDER BY created_at ASC LIMIT 1;
  
  IF uid IS NULL THEN
    RAISE NOTICE 'No users found. Please sign up first, then re-run this seed.';
    RETURN;
  END IF;

  -- ── Vendors ──
  INSERT INTO vendors (id, name, email, total_invoices, total_amount) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Acme Corp', 'billing@acme.com', 24, 187500),
    ('a0000000-0000-0000-0000-000000000002', 'TechPro Solutions', 'ap@techpro.io', 18, 92300),
    ('a0000000-0000-0000-0000-000000000003', 'Global Media Inc', 'finance@globalmedia.com', 12, 156000),
    ('a0000000-0000-0000-0000-000000000004', 'CreativeHub Agency', 'invoices@creativehub.co', 8, 45800),
    ('a0000000-0000-0000-0000-000000000005', 'DataStream Analytics', 'billing@datastream.ai', 15, 128900)
  ON CONFLICT (id) DO NOTHING;

  -- ── Invoices ──
  INSERT INTO invoices (id, number, vendor_id, status, amount, currency, issue_date, due_date, paid_date, description, approval_step, tags, created_by) VALUES
    ('b0000000-0000-0000-0000-000000000001', 'INV-2026-001', 'a0000000-0000-0000-0000-000000000001', 'paid', 12500, 'USD', '2026-01-15', '2026-02-15', '2026-02-10', 'Q1 Consulting Services', 5, ARRAY['consulting','q1'], uid),
    ('b0000000-0000-0000-0000-000000000002', 'INV-2026-002', 'a0000000-0000-0000-0000-000000000002', 'pending', 8750, 'USD', '2026-02-01', '2026-03-01', NULL, 'Cloud Infrastructure – February', 2, ARRAY['infrastructure'], uid),
    ('b0000000-0000-0000-0000-000000000003', 'INV-2026-003', 'a0000000-0000-0000-0000-000000000003', 'approved', 24000, 'USD', '2026-02-05', '2026-03-05', NULL, 'Digital Advertising Campaign – Phase 2', 4, ARRAY['marketing','advertising'], uid),
    ('b0000000-0000-0000-0000-000000000004', 'INV-2026-004', 'a0000000-0000-0000-0000-000000000004', 'overdue', 6200, 'USD', '2026-01-05', '2026-02-05', NULL, 'Brand Refresh Package', 3, ARRAY['branding'], uid),
    ('b0000000-0000-0000-0000-000000000005', 'INV-2026-005', 'a0000000-0000-0000-0000-000000000005', 'draft', 15800, 'USD', '2026-02-14', '2026-03-14', NULL, 'Data Analytics Platform License', 1, ARRAY['software','analytics'], uid),
    ('b0000000-0000-0000-0000-000000000006', 'INV-2026-006', 'a0000000-0000-0000-0000-000000000001', 'disputed', 9300, 'USD', '2026-01-20', '2026-02-20', NULL, 'Emergency Consulting Hours', 2, ARRAY['consulting','dispute'], uid),
    ('b0000000-0000-0000-0000-000000000007', 'INV-2026-007', 'a0000000-0000-0000-0000-000000000002', 'paid', 4200, 'USD', '2026-01-01', '2026-01-31', '2026-01-28', 'January Cloud Services', 5, ARRAY[]::TEXT[], uid),
    ('b0000000-0000-0000-0000-000000000008', 'INV-2026-008', 'a0000000-0000-0000-0000-000000000003', 'pending', 18500, 'USD', '2026-02-10', '2026-03-10', NULL, 'PR Campaign – Q1 Wrap', 1, ARRAY['pr'], uid)
  ON CONFLICT (id) DO NOTHING;

  -- ── Invoice Line Items ──
  INSERT INTO invoice_line_items (invoice_id, description, quantity, unit_price, total) VALUES
    ('b0000000-0000-0000-0000-000000000001', 'Strategy Consulting – Jan', 40, 200, 8000),
    ('b0000000-0000-0000-0000-000000000001', 'Market Analysis Report', 1, 4500, 4500),
    ('b0000000-0000-0000-0000-000000000002', 'AWS Hosting', 1, 5200, 5200),
    ('b0000000-0000-0000-0000-000000000002', 'CDN Services', 1, 1800, 1800),
    ('b0000000-0000-0000-0000-000000000002', 'SSL Certificates', 5, 350, 1750),
    ('b0000000-0000-0000-0000-000000000003', 'Campaign Management', 1, 12000, 12000),
    ('b0000000-0000-0000-0000-000000000003', 'Media Placement', 1, 10000, 10000),
    ('b0000000-0000-0000-0000-000000000003', 'Creative Design', 4, 500, 2000),
    ('b0000000-0000-0000-0000-000000000004', 'Logo Redesign', 1, 3500, 3500),
    ('b0000000-0000-0000-0000-000000000004', 'Brand Guidelines', 1, 2700, 2700),
    ('b0000000-0000-0000-0000-000000000005', 'Enterprise License – Annual', 1, 12000, 12000),
    ('b0000000-0000-0000-0000-000000000005', 'Premium Support', 1, 3800, 3800),
    ('b0000000-0000-0000-0000-000000000006', 'Emergency hours @ $300/hr', 31, 300, 9300),
    ('b0000000-0000-0000-0000-000000000007', 'Cloud compute', 1, 4200, 4200),
    ('b0000000-0000-0000-0000-000000000008', 'PR Strategy', 1, 10000, 10000),
    ('b0000000-0000-0000-0000-000000000008', 'Media Relations', 1, 8500, 8500);

  -- ── Invoice Comments ──
  INSERT INTO invoice_comments (invoice_id, user_id, text, created_at) VALUES
    ('b0000000-0000-0000-0000-000000000001', uid, 'Approved and processed.', '2026-02-08T14:00:00Z'),
    ('b0000000-0000-0000-0000-000000000003', uid, 'Budget approved by CFO.', '2026-02-12T09:30:00Z'),
    ('b0000000-0000-0000-0000-000000000004', uid, 'Please follow up on this.', '2026-02-10T11:00:00Z'),
    ('b0000000-0000-0000-0000-000000000006', uid, 'Hours seem inflated. Requesting breakdown.', '2026-02-06T16:45:00Z');

  -- ── Activity Log ──
  INSERT INTO activity_log (type, title, description, user_name, icon, created_at) VALUES
    ('payment', 'Payment Received', 'INV-2026-001 paid — $12,500 from Acme Corp', 'System', 'CreditCard', '2026-02-17T08:15:00Z'),
    ('approval', 'Invoice Approved', 'INV-2026-003 approved by CFO', 'Mark Thompson', 'CheckCircle', '2026-02-17T07:30:00Z'),
    ('document', 'Document Uploaded', 'GlobalMedia-Invoice-Feb.pdf uploaded', 'Sarah Mitchell', 'Upload', '2026-02-16T16:45:00Z'),
    ('invoice', 'New Invoice', 'INV-2026-008 created — $18,500', 'Sarah Mitchell', 'FileText', '2026-02-16T14:20:00Z'),
    ('system', 'AI Processing Complete', 'TechPro-MSA-2026.pdf analysis finished', 'AI Agent', 'Sparkles', '2026-02-16T11:00:00Z'),
    ('invoice', 'Invoice Disputed', 'INV-2026-006 flagged — hours discrepancy', 'Sarah Mitchell', 'AlertTriangle', '2026-02-15T16:45:00Z'),
    ('payment', 'Payment Sent', 'INV-2026-007 paid — $4,200 to TechPro', 'System', 'ArrowUpRight', '2026-02-15T10:30:00Z'),
    ('document', 'Contract Signed', 'DataStream-NDA.pdf signed by both parties', 'John Roberts', 'PenLine', '2026-02-14T15:00:00Z'),
    ('approval', 'Approval Requested', 'INV-2026-002 awaiting manager review', 'Sarah Mitchell', 'Clock', '2026-02-14T09:15:00Z'),
    ('system', 'Monthly Report Generated', 'January P&L report is ready', 'Finance Bot', 'BarChart3', '2026-02-13T08:00:00Z');

  -- ── Notifications ──
  INSERT INTO notifications (user_id, title, message, type, read, link, created_at) VALUES
    (uid, 'Invoice Overdue', 'INV-2026-004 from CreativeHub is 12 days overdue.', 'error', false, '/invoices/b0000000-0000-0000-0000-000000000004', '2026-02-17T07:00:00Z'),
    (uid, 'Payment Received', '$12,500 received from Acme Corp for INV-2026-001.', 'success', false, NULL, '2026-02-17T08:15:00Z'),
    (uid, 'New Invoice Pending', 'INV-2026-008 requires your approval.', 'warning', false, '/invoices/b0000000-0000-0000-0000-000000000008', '2026-02-16T14:20:00Z'),
    (uid, 'AI Analysis Complete', 'TechPro MSA contract analysis is ready.', 'info', true, '/documents', '2026-02-16T11:00:00Z'),
    (uid, 'Report Ready', 'January P&L report has been generated.', 'info', true, '/reports', '2026-02-13T08:00:00Z');

  -- ── Documents (metadata only, files go into Storage) ──
  INSERT INTO documents (id, name, category, size, mime_type, storage_path, uploaded_by, status, ai_status, ai_insights) VALUES
    (uuid_generate_v4(), 'INV-2026-001.pdf', 'invoices', 245000, 'application/pdf', 'documents/inv-2026-001.pdf', uid, 'ready', 'complete', 'Invoice matches PO #4521. All line items verified.'),
    (uuid_generate_v4(), 'Q1-Receipt-Acme.pdf', 'receipts', 128000, 'application/pdf', 'documents/q1-receipt-acme.pdf', uid, 'ready', 'complete', NULL),
    (uuid_generate_v4(), 'TechPro-MSA-2026.pdf', 'contracts', 1250000, 'application/pdf', 'documents/techpro-msa-2026.pdf', uid, 'ready', 'complete', 'Auto-renewal clause on page 12. Net-30 payment terms.'),
    (uuid_generate_v4(), 'Acme-W9-2026.pdf', 'w9', 89000, 'application/pdf', 'documents/acme-w9-2026.pdf', uid, 'ready', 'complete', NULL),
    (uuid_generate_v4(), 'January-PL-Report.xlsx', 'reports', 456000, 'application/vnd.ms-excel', 'documents/january-pl-report.xlsx', uid, 'ready', 'complete', NULL),
    (uuid_generate_v4(), 'GlobalMedia-Invoice-Feb.pdf', 'invoices', 312000, 'application/pdf', 'documents/globalmedia-invoice-feb.pdf', uid, 'processing', 'processing', NULL),
    (uuid_generate_v4(), 'DataStream-NDA.pdf', 'contracts', 780000, 'application/pdf', 'documents/datastream-nda.pdf', uid, 'ready', 'complete', NULL),
    (uuid_generate_v4(), 'Tax-Filing-2025.pdf', 'tax', 2100000, 'application/pdf', 'documents/tax-filing-2025.pdf', uid, 'ready', 'complete', NULL),
    (uuid_generate_v4(), 'CreativeHub-Receipt.jpg', 'receipts', 1800000, 'image/jpeg', 'documents/creativehub-receipt.jpg', uid, 'ready', 'complete', NULL),
    (uuid_generate_v4(), 'Vendor-Comparison.csv', 'other', 45000, 'text/csv', 'documents/vendor-comparison.csv', uid, 'ready', 'complete', NULL);

  -- ── Transactions ──
  INSERT INTO transactions (invoice_id, type, amount, currency, description, date, created_by) VALUES
    ('b0000000-0000-0000-0000-000000000001', 'payment', 12500, 'USD', 'Payment for INV-2026-001', '2026-02-10', uid),
    ('b0000000-0000-0000-0000-000000000007', 'payment', 4200, 'USD', 'Payment for INV-2026-007', '2026-01-28', uid);

  RAISE NOTICE 'Seed data inserted successfully for user %', uid;
END $$;
