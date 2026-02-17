export const mockData = {
  metrics: {
    outstandingBalance: { value: 284750.00, trend: -3.2, currency: 'EUR' },
    pendingApproval: { count: 12, urgent: 3 },
    recentPayments: { value: 156320.00, count: 28, currency: 'EUR' },
    nextPaymentDue: { date: '2026-02-24', amount: 45000.00, vendor: 'MediaCorp SA', currency: 'EUR' },
    cashFlowStatus: { status: 'healthy', inflow: 520000, outflow: 385000, currency: 'EUR' }
  },

  activity: [
    { id: 'act_01', type: 'invoice_approved', description: 'Invoice #INV-2026-0089 approved by AI Agent', timestamp: '2026-02-17T09:32:00Z', user: 'AI Accounting Agent', avatar: 'ai' },
    { id: 'act_02', type: 'payment_received', description: 'Payment of €32,500 received from TechVentures EU', timestamp: '2026-02-17T08:15:00Z', user: 'System', avatar: 'system' },
    { id: 'act_03', type: 'document_uploaded', description: 'Q4 2025 Financial Report uploaded and processed', timestamp: '2026-02-16T16:45:00Z', user: 'María García', avatar: 'mg' },
    { id: 'act_04', type: 'invoice_created', description: 'Invoice #INV-2026-0091 created from scanned document', timestamp: '2026-02-16T14:20:00Z', user: 'AI Accounting Agent', avatar: 'ai' },
    { id: 'act_05', type: 'approval_pending', description: 'Invoice #INV-2026-0087 requires manual review - amount exceeds threshold', timestamp: '2026-02-16T11:00:00Z', user: 'System', avatar: 'system' },
    { id: 'act_06', type: 'report_generated', description: 'Monthly Cash Flow Report (January 2026) generated', timestamp: '2026-02-15T17:30:00Z', user: 'AI Accounting Agent', avatar: 'ai' },
    { id: 'act_07', type: 'payment_sent', description: 'Payment of €18,750 sent to Global Media Partners', timestamp: '2026-02-15T10:00:00Z', user: 'María García', avatar: 'mg' },
    { id: 'act_08', type: 'invoice_disputed', description: 'Invoice #INV-2026-0082 disputed - line item discrepancy', timestamp: '2026-02-14T15:20:00Z', user: 'Carlos Ruiz', avatar: 'cr' },
    { id: 'act_09', type: 'document_processed', description: 'Vendor W-9 form for Digital Strategies Inc. verified', timestamp: '2026-02-14T09:45:00Z', user: 'AI Accounting Agent', avatar: 'ai' },
    { id: 'act_10', type: 'budget_alert', description: 'Marketing budget utilization reached 85% for February', timestamp: '2026-02-13T16:00:00Z', user: 'System', avatar: 'system' }
  ],

  cashflow: {
    months: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
    inflow: [480000, 520000, 495000, 610000, 540000, 520000],
    outflow: [350000, 410000, 380000, 450000, 395000, 385000]
  },

  invoices: [
    { id: 'inv_001', number: 'INV-2026-0091', vendor: 'MediaCorp SA', description: 'Q1 2026 Media Buying Services', date: '2026-02-15', dueDate: '2026-03-15', amount: 45000.00, currency: 'EUR', status: 'pending', category: 'Media Services' },
    { id: 'inv_002', number: 'INV-2026-0090', vendor: 'TechVentures EU', description: 'Software Licensing - Annual Renewal', date: '2026-02-12', dueDate: '2026-03-12', amount: 32500.00, currency: 'EUR', status: 'approved', category: 'Technology' },
    { id: 'inv_003', number: 'INV-2026-0089', vendor: 'Global Media Partners', description: 'Digital Campaign Management - January', date: '2026-02-10', dueDate: '2026-03-10', amount: 18750.00, currency: 'EUR', status: 'paid', category: 'Digital Marketing' },
    { id: 'inv_004', number: 'INV-2026-0088', vendor: 'Creative Studio Barcelona', description: 'Brand Identity Redesign - Phase 2', date: '2026-02-08', dueDate: '2026-03-08', amount: 67200.00, currency: 'EUR', status: 'pending', category: 'Creative Services' },
    { id: 'inv_005', number: 'INV-2026-0087', vendor: 'Iberian Press Network', description: 'PR Distribution Services - Q4 2025', date: '2026-02-05', dueDate: '2026-02-20', amount: 12800.00, currency: 'EUR', status: 'overdue', category: 'Public Relations' },
    { id: 'inv_006', number: 'INV-2026-0086', vendor: 'DataInsights Corp', description: 'Market Research & Analytics Platform', date: '2026-02-01', dueDate: '2026-03-01', amount: 28900.00, currency: 'EUR', status: 'approved', category: 'Research' },
    { id: 'inv_007', number: 'INV-2026-0085', vendor: 'Cloud Infrastructure Ltd', description: 'Cloud Hosting - February 2026', date: '2026-01-28', dueDate: '2026-02-28', amount: 8450.00, currency: 'EUR', status: 'paid', category: 'Technology' },
    { id: 'inv_008', number: 'INV-2026-0084', vendor: 'Legal Associates Madrid', description: 'Regulatory Compliance Consultation', date: '2026-01-25', dueDate: '2026-02-25', amount: 15600.00, currency: 'EUR', status: 'pending', category: 'Legal' },
    { id: 'inv_009', number: 'INV-2026-0083', vendor: 'EventPro International', description: 'Annual Corporate Summit Planning', date: '2026-01-20', dueDate: '2026-02-20', amount: 95000.00, currency: 'EUR', status: 'draft', category: 'Events' },
    { id: 'inv_010', number: 'INV-2026-0082', vendor: 'Digital Strategies Inc', description: 'SEO & Content Strategy - December', date: '2026-01-15', dueDate: '2026-02-15', amount: 22300.00, currency: 'EUR', status: 'disputed', category: 'Digital Marketing' },
    { id: 'inv_011', number: 'INV-2026-0081', vendor: 'Translation Services EU', description: 'Multi-language Content Localization', date: '2026-01-12', dueDate: '2026-02-12', amount: 11250.00, currency: 'EUR', status: 'paid', category: 'Content' },
    { id: 'inv_012', number: 'INV-2026-0080', vendor: 'Office Solutions Spain', description: 'Office Supplies & Equipment Q4', date: '2026-01-10', dueDate: '2026-02-10', amount: 4850.00, currency: 'EUR', status: 'paid', category: 'Operations' }
  ],

  lineItems: {
    'inv_001': [
      { description: 'TV Campaign Placement - National Networks', quantity: 1, unitPrice: 22000.00, total: 22000.00 },
      { description: 'Digital Display Advertising Package', quantity: 1, unitPrice: 12000.00, total: 12000.00 },
      { description: 'Social Media Campaign Management', quantity: 1, unitPrice: 8000.00, total: 8000.00 },
      { description: 'Media Analytics & Reporting', quantity: 1, unitPrice: 3000.00, total: 3000.00 }
    ],
    'inv_004': [
      { description: 'Brand Strategy & Positioning', quantity: 40, unitPrice: 180.00, total: 7200.00 },
      { description: 'Visual Identity System Design', quantity: 1, unitPrice: 25000.00, total: 25000.00 },
      { description: 'Brand Guidelines Documentation', quantity: 1, unitPrice: 15000.00, total: 15000.00 },
      { description: 'Digital Asset Production', quantity: 1, unitPrice: 20000.00, total: 20000.00 }
    ]
  },

  comments: {
    'inv_001': [
      { id: 'cmt_01', user: 'AI Accounting Agent', text: 'Invoice scanned and data extracted automatically. All line items verified against contract terms. Flagged for manual review due to amount exceeding €40,000 threshold.', timestamp: '2026-02-15T10:30:00Z', type: 'ai' },
      { id: 'cmt_02', user: 'María García', text: 'Verified with the media team. Amounts align with the approved Q1 media plan. Proceeding with approval workflow.', timestamp: '2026-02-16T09:15:00Z', type: 'human' }
    ]
  },

  approvalHistory: {
    'inv_001': [
      { step: 'Document Scan', status: 'completed', date: '2026-02-15T10:00:00Z', agent: 'AI Scanner' },
      { step: 'Data Extraction', status: 'completed', date: '2026-02-15T10:15:00Z', agent: 'AI Extractor' },
      { step: 'Validation', status: 'completed', date: '2026-02-15T10:30:00Z', agent: 'AI Validator' },
      { step: 'Manager Review', status: 'current', date: null, agent: 'María García' },
      { step: 'Final Approval', status: 'pending', date: null, agent: 'CFO Office' }
    ]
  },

  documents: [
    { id: 'doc_001', name: 'INV-2026-0091.pdf', category: 'invoices', size: '245 KB', uploadDate: '2026-02-15', status: 'processed', aiStatus: 'Data extracted', type: 'pdf' },
    { id: 'doc_002', name: 'Q4-2025-Financial-Report.pdf', category: 'reports', size: '1.8 MB', uploadDate: '2026-02-16', status: 'processed', aiStatus: 'Analyzed', type: 'pdf' },
    { id: 'doc_003', name: 'MediaCorp-Contract-2026.pdf', category: 'contracts', size: '520 KB', uploadDate: '2026-02-10', status: 'processed', aiStatus: 'Terms extracted', type: 'pdf' },
    { id: 'doc_004', name: 'W9-DigitalStrategies.pdf', category: 'tax', size: '180 KB', uploadDate: '2026-02-14', status: 'processed', aiStatus: 'Verified', type: 'pdf' },
    { id: 'doc_005', name: 'Receipt-CloudHosting-Feb.pdf', category: 'receipts', size: '95 KB', uploadDate: '2026-02-01', status: 'processed', aiStatus: 'Categorized', type: 'pdf' },
    { id: 'doc_006', name: 'TechVentures-License-Agreement.pdf', category: 'contracts', size: '890 KB', uploadDate: '2026-01-28', status: 'processed', aiStatus: 'Terms extracted', type: 'pdf' },
    { id: 'doc_007', name: 'January-2026-Bank-Statement.pdf', category: 'statements', size: '340 KB', uploadDate: '2026-02-05', status: 'processed', aiStatus: 'Reconciled', type: 'pdf' },
    { id: 'doc_008', name: 'EventPro-Proposal.pdf', category: 'proposals', size: '2.1 MB', uploadDate: '2026-01-20', status: 'processed', aiStatus: 'Summarized', type: 'pdf' },
    { id: 'doc_009', name: 'INV-2026-0090.pdf', category: 'invoices', size: '210 KB', uploadDate: '2026-02-12', status: 'processed', aiStatus: 'Data extracted', type: 'pdf' },
    { id: 'doc_010', name: 'Expense-Report-Jan2026.xlsx', category: 'reports', size: '450 KB', uploadDate: '2026-02-08', status: 'processing', aiStatus: 'Categorizing expenses...', type: 'xlsx' }
  ],

  reportSummary: {
    totalRevenue: { value: 2450000, change: 8.3, currency: 'EUR' },
    totalExpenses: { value: 1890000, change: 5.1, currency: 'EUR' },
    netIncome: { value: 560000, change: 15.7, currency: 'EUR' },
    profitMargin: { value: 22.9, change: 1.8 }
  },

  cashflowChart: {
    labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
    inflow: [450000, 480000, 520000, 495000, 610000, 540000, 520000],
    outflow: [320000, 350000, 410000, 380000, 450000, 395000, 385000],
    net: [130000, 130000, 110000, 115000, 160000, 145000, 135000]
  },

  expensesChart: {
    categories: [
      { name: 'Media Services', value: 485000, color: '#DC2626' },
      { name: 'Technology', value: 312000, color: '#1E293B' },
      { name: 'Creative Services', value: 278000, color: '#059669' },
      { name: 'Public Relations', value: 195000, color: '#D97706' },
      { name: 'Legal & Compliance', value: 142000, color: '#7C3AED' },
      { name: 'Operations', value: 98000, color: '#0891B2' },
      { name: 'Events', value: 180000, color: '#BE185D' },
      { name: 'Research', value: 200000, color: '#4F46E5' }
    ]
  },

  revenueChart: {
    labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
    clients: [
      { name: 'Grupo Empresarial Iberia', data: [120000, 135000, 140000, 128000, 155000, 145000, 150000] },
      { name: 'TechVentures EU', data: [85000, 90000, 95000, 88000, 102000, 98000, 95000] },
      { name: 'Global Media Partners', data: [65000, 70000, 72000, 68000, 78000, 75000, 72000] },
      { name: 'Others', data: [45000, 50000, 55000, 48000, 62000, 58000, 55000] }
    ]
  },

  budgetChart: {
    categories: ['Media', 'Tech', 'Creative', 'PR', 'Legal', 'Events', 'Research', 'Ops'],
    budget: [500000, 350000, 300000, 220000, 160000, 200000, 230000, 120000],
    actual: [485000, 312000, 278000, 195000, 142000, 180000, 200000, 98000]
  },

  notifications: [
    { id: 'notif_01', type: 'urgent', title: 'Invoice Overdue', message: 'INV-2026-0087 is 3 days past due', time: '2 hours ago', read: false },
    { id: 'notif_02', type: 'action', title: 'Approval Required', message: '3 invoices awaiting your approval', time: '4 hours ago', read: false },
    { id: 'notif_03', type: 'info', title: 'Report Ready', message: 'January Cash Flow Report is available', time: '1 day ago', read: false },
    { id: 'notif_04', type: 'success', title: 'Payment Confirmed', message: '€32,500 from TechVentures EU received', time: '1 day ago', read: true },
    { id: 'notif_05', type: 'warning', title: 'Budget Alert', message: 'Marketing budget at 85% utilization', time: '2 days ago', read: true }
  ]
}
