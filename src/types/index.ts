// ============================================================
// LLYC Client Portal - TypeScript Type Definitions
// ============================================================

// --- Auth ---
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'accountant' | 'viewer';
  avatar?: string;
  company: string;
  lastLogin?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

// --- Invoice ---
export type InvoiceStatus = 'draft' | 'pending' | 'approved' | 'paid' | 'overdue' | 'disputed' | 'cancelled';

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  category?: string;
}

export interface InvoiceComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  number: string;
  vendor: string;
  vendorId: string;
  customer?: string;
  customerId?: string;
  status: InvoiceStatus;
  amount: number;
  currency: string;
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  description?: string;
  lineItems: InvoiceLineItem[];
  comments: InvoiceComment[];
  approvalStep: number;
  tags?: string[];
  attachments?: string[];
}

export interface InvoiceFilters {
  search: string;
  status: InvoiceStatus | 'all';
  vendor: string;
  dateFrom: string;
  dateTo: string;
  amountMin: string;
  amountMax: string;
  sortBy: 'number' | 'vendor' | 'date' | 'amount' | 'status';
  sortDir: 'asc' | 'desc';
}

// --- Documents ---
export type DocumentCategory = 'invoices' | 'receipts' | 'contracts' | 'w9' | 'tax' | 'reports' | 'other';

export interface Document {
  id: string;
  name: string;
  category: DocumentCategory;
  size: number;
  type: string;
  uploadedAt: string;
  uploadedBy: string;
  status: 'processing' | 'ready' | 'error';
  aiStatus?: 'pending' | 'processing' | 'complete' | 'failed';
  aiInsights?: string;
  thumbnailUrl?: string;
  url?: string;
  tags?: string[];
}

// --- Dashboard ---
export interface MetricData {
  label: string;
  value: string;
  change: number;
  changeLabel: string;
  icon: string;
  color: 'blue' | 'yellow' | 'green' | 'red' | 'purple';
}

export interface ActivityEvent {
  id: string;
  type: 'invoice' | 'payment' | 'document' | 'approval' | 'system';
  title: string;
  description: string;
  timestamp: string;
  user?: string;
  icon: string;
}

// --- Reports ---
export type ReportType = 'pl' | 'cashflow' | 'ar-aging' | 'ap-aging';

export interface ReportConfig {
  id: string;
  name: string;
  type: ReportType;
  description: string;
  icon: string;
  lastRun?: string;
}

export interface ScheduledReport {
  id: string;
  name: string;
  type: ReportType;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextRun: string;
  recipients: string[];
  active: boolean;
}

export interface ChartDataPoint {
  name: string;
  [key: string]: string | number;
}

// --- Vendor & Customer ---
export interface Vendor {
  id: string;
  name: string;
  email: string;
  totalInvoices: number;
  totalAmount: number;
}

// --- Notifications ---
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
  link?: string;
}

// --- API ---
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// --- Settings ---
export interface UserSettings {
  notifications: {
    invoiceUpdates: boolean;
    paymentAlerts: boolean;
    documentUploads: boolean;
    approvalRequests: boolean;
    systemUpdates: boolean;
  };
  security: {
    twoFactorEnabled: boolean;
  };
  aiAgent: {
    autoApproveThreshold: number;
    autoCategorize: boolean;
    duplicateDetection: boolean;
  };
}
