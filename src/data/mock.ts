// ============================================================
// Mock Data for LLYC Client Portal
// ============================================================
import type {
  User, Invoice, Document, MetricData, ActivityEvent,
  ReportConfig, ScheduledReport, Vendor, Notification, ChartDataPoint, UserSettings
} from '@/types';

export const mockUser: User = {
  id: 'u1',
  email: 'client@llyc.net',
  name: 'Sarah Mitchell',
  role: 'admin',
  avatar: '',
  company: 'LLYC Partners',
  lastLogin: '2026-02-17T08:30:00Z',
};

export const mockVendors: Vendor[] = [
  { id: 'v1', name: 'Acme Corp', email: 'billing@acme.com', totalInvoices: 24, totalAmount: 187500 },
  { id: 'v2', name: 'TechPro Solutions', email: 'ap@techpro.io', totalInvoices: 18, totalAmount: 92300 },
  { id: 'v3', name: 'Global Media Inc', email: 'finance@globalmedia.com', totalInvoices: 12, totalAmount: 156000 },
  { id: 'v4', name: 'CreativeHub Agency', email: 'invoices@creativehub.co', totalInvoices: 8, totalAmount: 45800 },
  { id: 'v5', name: 'DataStream Analytics', email: 'billing@datastream.ai', totalInvoices: 15, totalAmount: 128900 },
];

export const mockInvoices: Invoice[] = [
  {
    id: 'inv-001', number: 'INV-2026-001', vendor: 'Acme Corp', vendorId: 'v1',
    status: 'paid', amount: 12500, currency: 'USD',
    issueDate: '2026-01-15', dueDate: '2026-02-15', paidDate: '2026-02-10',
    description: 'Q1 Consulting Services',
    lineItems: [
      { id: 'li1', description: 'Strategy Consulting - Jan', quantity: 40, unitPrice: 200, total: 8000 },
      { id: 'li2', description: 'Market Analysis Report', quantity: 1, unitPrice: 4500, total: 4500 },
    ],
    comments: [
      { id: 'c1', userId: 'u1', userName: 'Sarah Mitchell', text: 'Approved and processed.', createdAt: '2026-02-08T14:00:00Z' },
    ],
    approvalStep: 5, tags: ['consulting', 'q1'],
  },
  {
    id: 'inv-002', number: 'INV-2026-002', vendor: 'TechPro Solutions', vendorId: 'v2',
    status: 'pending', amount: 8750, currency: 'USD',
    issueDate: '2026-02-01', dueDate: '2026-03-01',
    description: 'Cloud Infrastructure - February',
    lineItems: [
      { id: 'li3', description: 'AWS Hosting', quantity: 1, unitPrice: 5200, total: 5200 },
      { id: 'li4', description: 'CDN Services', quantity: 1, unitPrice: 1800, total: 1800 },
      { id: 'li5', description: 'SSL Certificates', quantity: 5, unitPrice: 350, total: 1750 },
    ],
    comments: [],
    approvalStep: 2, tags: ['infrastructure'],
  },
  {
    id: 'inv-003', number: 'INV-2026-003', vendor: 'Global Media Inc', vendorId: 'v3',
    status: 'approved', amount: 24000, currency: 'USD',
    issueDate: '2026-02-05', dueDate: '2026-03-05',
    description: 'Digital Advertising Campaign - Phase 2',
    lineItems: [
      { id: 'li6', description: 'Campaign Management', quantity: 1, unitPrice: 12000, total: 12000 },
      { id: 'li7', description: 'Media Placement', quantity: 1, unitPrice: 10000, total: 10000 },
      { id: 'li8', description: 'Creative Design', quantity: 4, unitPrice: 500, total: 2000 },
    ],
    comments: [
      { id: 'c2', userId: 'u1', userName: 'Sarah Mitchell', text: 'Budget approved by CFO.', createdAt: '2026-02-12T09:30:00Z' },
    ],
    approvalStep: 4, tags: ['marketing', 'advertising'],
  },
  {
    id: 'inv-004', number: 'INV-2026-004', vendor: 'CreativeHub Agency', vendorId: 'v4',
    status: 'overdue', amount: 6200, currency: 'USD',
    issueDate: '2026-01-05', dueDate: '2026-02-05',
    description: 'Brand Refresh Package',
    lineItems: [
      { id: 'li9', description: 'Logo Redesign', quantity: 1, unitPrice: 3500, total: 3500 },
      { id: 'li10', description: 'Brand Guidelines', quantity: 1, unitPrice: 2700, total: 2700 },
    ],
    comments: [
      { id: 'c3', userId: 'u1', userName: 'Sarah Mitchell', text: 'Please follow up on this.', createdAt: '2026-02-10T11:00:00Z' },
    ],
    approvalStep: 3, tags: ['branding'],
  },
  {
    id: 'inv-005', number: 'INV-2026-005', vendor: 'DataStream Analytics', vendorId: 'v5',
    status: 'draft', amount: 15800, currency: 'USD',
    issueDate: '2026-02-14', dueDate: '2026-03-14',
    description: 'Data Analytics Platform License',
    lineItems: [
      { id: 'li11', description: 'Enterprise License - Annual', quantity: 1, unitPrice: 12000, total: 12000 },
      { id: 'li12', description: 'Premium Support', quantity: 1, unitPrice: 3800, total: 3800 },
    ],
    comments: [],
    approvalStep: 1, tags: ['software', 'analytics'],
  },
  {
    id: 'inv-006', number: 'INV-2026-006', vendor: 'Acme Corp', vendorId: 'v1',
    status: 'disputed', amount: 9300, currency: 'USD',
    issueDate: '2026-01-20', dueDate: '2026-02-20',
    description: 'Emergency Consulting Hours',
    lineItems: [
      { id: 'li13', description: 'Emergency hours @ $300/hr', quantity: 31, unitPrice: 300, total: 9300 },
    ],
    comments: [
      { id: 'c4', userId: 'u1', userName: 'Sarah Mitchell', text: 'Hours seem inflated. Requesting breakdown.', createdAt: '2026-02-06T16:45:00Z' },
    ],
    approvalStep: 2, tags: ['consulting', 'dispute'],
  },
  {
    id: 'inv-007', number: 'INV-2026-007', vendor: 'TechPro Solutions', vendorId: 'v2',
    status: 'paid', amount: 4200, currency: 'USD',
    issueDate: '2026-01-01', dueDate: '2026-01-31', paidDate: '2026-01-28',
    description: 'January Cloud Services',
    lineItems: [
      { id: 'li14', description: 'Cloud compute', quantity: 1, unitPrice: 4200, total: 4200 },
    ],
    comments: [],
    approvalStep: 5,
  },
  {
    id: 'inv-008', number: 'INV-2026-008', vendor: 'Global Media Inc', vendorId: 'v3',
    status: 'pending', amount: 18500, currency: 'USD',
    issueDate: '2026-02-10', dueDate: '2026-03-10',
    description: 'PR Campaign - Q1 Wrap',
    lineItems: [
      { id: 'li15', description: 'PR Strategy', quantity: 1, unitPrice: 10000, total: 10000 },
      { id: 'li16', description: 'Media Relations', quantity: 1, unitPrice: 8500, total: 8500 },
    ],
    comments: [],
    approvalStep: 1, tags: ['pr'],
  },
];

export const mockDocuments: Document[] = [
  { id: 'd1', name: 'INV-2026-001.pdf', category: 'invoices', size: 245000, type: 'application/pdf', uploadedAt: '2026-02-10T14:30:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Invoice matches PO #4521. All line items verified.' },
  { id: 'd2', name: 'Q1-Receipt-Acme.pdf', category: 'receipts', size: 128000, type: 'application/pdf', uploadedAt: '2026-02-09T10:15:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete' },
  { id: 'd3', name: 'TechPro-MSA-2026.pdf', category: 'contracts', size: 1250000, type: 'application/pdf', uploadedAt: '2026-02-01T09:00:00Z', uploadedBy: 'John Roberts', status: 'ready', aiStatus: 'complete', aiInsights: 'Auto-renewal clause on page 12. Net-30 payment terms.' },
  { id: 'd4', name: 'Acme-W9-2026.pdf', category: 'w9', size: 89000, type: 'application/pdf', uploadedAt: '2026-01-15T11:30:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete' },
  { id: 'd5', name: 'January-PL-Report.xlsx', category: 'reports', size: 456000, type: 'application/vnd.ms-excel', uploadedAt: '2026-02-05T16:00:00Z', uploadedBy: 'Finance Bot', status: 'ready', aiStatus: 'complete' },
  { id: 'd6', name: 'GlobalMedia-Invoice-Feb.pdf', category: 'invoices', size: 312000, type: 'application/pdf', uploadedAt: '2026-02-12T08:45:00Z', uploadedBy: 'Sarah Mitchell', status: 'processing', aiStatus: 'processing' },
  { id: 'd7', name: 'DataStream-NDA.pdf', category: 'contracts', size: 780000, type: 'application/pdf', uploadedAt: '2026-02-13T14:20:00Z', uploadedBy: 'John Roberts', status: 'ready', aiStatus: 'complete' },
  { id: 'd8', name: 'Tax-Filing-2025.pdf', category: 'tax', size: 2100000, type: 'application/pdf', uploadedAt: '2026-01-30T10:00:00Z', uploadedBy: 'Finance Bot', status: 'ready', aiStatus: 'complete' },
  { id: 'd9', name: 'CreativeHub-Receipt.jpg', category: 'receipts', size: 1800000, type: 'image/jpeg', uploadedAt: '2026-02-14T09:30:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete' },
  { id: 'd10', name: 'Vendor-Comparison.csv', category: 'other', size: 45000, type: 'text/csv', uploadedAt: '2026-02-11T15:45:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete' },
];

export const mockMetrics: MetricData[] = [
  { label: 'Outstanding Balance', value: '$76,750', change: -5.2, changeLabel: 'vs last month', icon: 'DollarSign', color: 'blue' },
  { label: 'Pending Approvals', value: '4', change: 12, changeLabel: 'vs last week', icon: 'Clock', color: 'yellow' },
  { label: 'Recent Payments', value: '$16,700', change: 8.3, changeLabel: 'this month', icon: 'CreditCard', color: 'green' },
  { label: 'Next Due', value: 'Mar 1', change: 0, changeLabel: 'INV-2026-002', icon: 'Calendar', color: 'red' },
  { label: 'Cash Flow', value: '+$42,300', change: 15.7, changeLabel: 'positive trend', icon: 'TrendingUp', color: 'purple' },
];

export const mockActivity: ActivityEvent[] = [
  { id: 'a1', type: 'payment', title: 'Payment Received', description: 'INV-2026-001 paid — $12,500 from Acme Corp', timestamp: '2026-02-17T08:15:00Z', user: 'System', icon: 'CreditCard' },
  { id: 'a2', type: 'approval', title: 'Invoice Approved', description: 'INV-2026-003 approved by CFO', timestamp: '2026-02-17T07:30:00Z', user: 'Mark Thompson', icon: 'CheckCircle' },
  { id: 'a3', type: 'document', title: 'Document Uploaded', description: 'GlobalMedia-Invoice-Feb.pdf uploaded', timestamp: '2026-02-16T16:45:00Z', user: 'Sarah Mitchell', icon: 'Upload' },
  { id: 'a4', type: 'invoice', title: 'New Invoice', description: 'INV-2026-008 created — $18,500', timestamp: '2026-02-16T14:20:00Z', user: 'Sarah Mitchell', icon: 'FileText' },
  { id: 'a5', type: 'system', title: 'AI Processing Complete', description: 'TechPro-MSA-2026.pdf analysis finished', timestamp: '2026-02-16T11:00:00Z', user: 'AI Agent', icon: 'Sparkles' },
  { id: 'a6', type: 'invoice', title: 'Invoice Disputed', description: 'INV-2026-006 flagged — hours discrepancy', timestamp: '2026-02-15T16:45:00Z', user: 'Sarah Mitchell', icon: 'AlertTriangle' },
  { id: 'a7', type: 'payment', title: 'Payment Sent', description: 'INV-2026-007 paid — $4,200 to TechPro', timestamp: '2026-02-15T10:30:00Z', user: 'System', icon: 'ArrowUpRight' },
  { id: 'a8', type: 'document', title: 'Contract Signed', description: 'DataStream-NDA.pdf signed by both parties', timestamp: '2026-02-14T15:00:00Z', user: 'John Roberts', icon: 'PenLine' },
  { id: 'a9', type: 'approval', title: 'Approval Requested', description: 'INV-2026-002 awaiting manager review', timestamp: '2026-02-14T09:15:00Z', user: 'Sarah Mitchell', icon: 'Clock' },
  { id: 'a10', type: 'system', title: 'Monthly Report Generated', description: 'January P&L report is ready', timestamp: '2026-02-13T08:00:00Z', user: 'Finance Bot', icon: 'BarChart3' },
];

export const mockReports: ReportConfig[] = [
  { id: 'r1', name: 'Profit & Loss', type: 'pl', description: 'Revenue, expenses, and net income summary', icon: 'TrendingUp', lastRun: '2026-02-15T08:00:00Z' },
  { id: 'r2', name: 'Cash Flow Statement', type: 'cashflow', description: 'Operating, investing, and financing activities', icon: 'ArrowRightLeft', lastRun: '2026-02-15T08:00:00Z' },
  { id: 'r3', name: 'AR Aging Report', type: 'ar-aging', description: 'Accounts receivable by aging bucket', icon: 'Clock', lastRun: '2026-02-14T08:00:00Z' },
  { id: 'r4', name: 'AP Aging Report', type: 'ap-aging', description: 'Accounts payable by aging bucket', icon: 'Calendar', lastRun: '2026-02-14T08:00:00Z' },
];

export const mockScheduledReports: ScheduledReport[] = [
  { id: 'sr1', name: 'Weekly Cash Flow', type: 'cashflow', frequency: 'weekly', nextRun: '2026-02-24', recipients: ['sarah@llyc.net', 'cfo@llyc.net'], active: true },
  { id: 'sr2', name: 'Monthly P&L', type: 'pl', frequency: 'monthly', nextRun: '2026-03-01', recipients: ['sarah@llyc.net', 'board@llyc.net'], active: true },
  { id: 'sr3', name: 'Daily AR Aging', type: 'ar-aging', frequency: 'daily', nextRun: '2026-02-18', recipients: ['collections@llyc.net'], active: false },
];

export const mockCashFlowData: ChartDataPoint[] = [
  { name: 'Sep', inflow: 85000, outflow: 62000 },
  { name: 'Oct', inflow: 92000, outflow: 71000 },
  { name: 'Nov', inflow: 78000, outflow: 65000 },
  { name: 'Dec', inflow: 105000, outflow: 82000 },
  { name: 'Jan', inflow: 95000, outflow: 76000 },
  { name: 'Feb', inflow: 110000, outflow: 68000 },
];

export const mockExpenseData: ChartDataPoint[] = [
  { name: 'Consulting', value: 35 },
  { name: 'Infrastructure', value: 22 },
  { name: 'Marketing', value: 20 },
  { name: 'Software', value: 15 },
  { name: 'Other', value: 8 },
];

export const mockRevenueData: ChartDataPoint[] = [
  { name: 'Sep', revenue: 85000, target: 80000 },
  { name: 'Oct', revenue: 92000, target: 85000 },
  { name: 'Nov', revenue: 78000, target: 85000 },
  { name: 'Dec', revenue: 105000, target: 90000 },
  { name: 'Jan', revenue: 95000, target: 92000 },
  { name: 'Feb', revenue: 110000, target: 95000 },
];

export const mockBudgetData: ChartDataPoint[] = [
  { name: 'Consulting', budget: 40000, actual: 35200 },
  { name: 'Infrastructure', budget: 25000, actual: 22100 },
  { name: 'Marketing', budget: 30000, actual: 28500 },
  { name: 'Software', budget: 18000, actual: 15800 },
  { name: 'Operations', budget: 15000, actual: 16200 },
];

export const mockNotifications: Notification[] = [
  { id: 'n1', title: 'Invoice Overdue', message: 'INV-2026-004 from CreativeHub is 12 days overdue.', type: 'error', read: false, createdAt: '2026-02-17T07:00:00Z', link: '/invoices/inv-004' },
  { id: 'n2', title: 'Payment Received', message: '$12,500 received from Acme Corp for INV-2026-001.', type: 'success', read: false, createdAt: '2026-02-17T08:15:00Z' },
  { id: 'n3', title: 'New Invoice Pending', message: 'INV-2026-008 requires your approval.', type: 'warning', read: false, createdAt: '2026-02-16T14:20:00Z', link: '/invoices/inv-008' },
  { id: 'n4', title: 'AI Analysis Complete', message: 'TechPro MSA contract analysis is ready.', type: 'info', read: true, createdAt: '2026-02-16T11:00:00Z', link: '/documents' },
  { id: 'n5', title: 'Report Ready', message: 'January P&L report has been generated.', type: 'info', read: true, createdAt: '2026-02-13T08:00:00Z', link: '/reports' },
];

export const mockSettings: UserSettings = {
  notifications: {
    invoiceUpdates: true,
    paymentAlerts: true,
    documentUploads: true,
    approvalRequests: true,
    systemUpdates: false,
  },
  security: {
    twoFactorEnabled: false,
  },
  aiAgent: {
    autoApproveThreshold: 5000,
    autoCategorize: true,
    duplicateDetection: true,
  },
};
