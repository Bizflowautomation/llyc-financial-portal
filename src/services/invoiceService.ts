// ============================================================
// Invoice Service – Supabase integration with demo fallback
// ============================================================
import { supabase } from '@/lib/supabase';
import type { Invoice, InvoiceLineItem, InvoiceComment, Vendor } from '@/types';

// ── Mappers ──

function mapInvoice(row: any): Invoice {
  return {
    id: row.id,
    number: row.number,
    vendor: row.vendors?.name || row.vendor_name || '',
    vendorId: row.vendor_id,
    customer: row.customers?.name || undefined,
    customerId: row.customer_id || undefined,
    status: row.status,
    amount: Number(row.amount),
    currency: row.currency || 'USD',
    issueDate: row.issue_date,
    dueDate: row.due_date,
    paidDate: row.paid_date || undefined,
    description: row.description || undefined,
    lineItems: (row.invoice_line_items || row.lineItems || []).map(mapLineItem),
    comments: (row.invoice_comments || row.comments || []).map(mapComment),
    approvalStep: row.approval_step ?? 0,
    tags: row.tags || [],
    attachments: [],
  };
}

function mapLineItem(row: any): InvoiceLineItem {
  return {
    id: row.id,
    description: row.description,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price || row.unitPrice),
    total: Number(row.total),
    category: row.category || undefined,
  };
}

function mapComment(row: any): InvoiceComment {
  return {
    id: row.id,
    userId: row.user_id || row.userId,
    userName: row.profiles?.full_name || row.userName || 'Unknown',
    userAvatar: row.profiles?.avatar_url || row.userAvatar || undefined,
    text: row.text,
    createdAt: row.created_at || row.createdAt,
  };
}

// ── Demo Data ──

const DEMO_VENDORS: Vendor[] = [
  { id: 'v1', name: 'Acme Corp', email: 'billing@acmecorp.com', totalInvoices: 3, totalAmount: 27800 },
  { id: 'v2', name: 'Global Media', email: 'accounts@globalmedia.com', totalInvoices: 2, totalAmount: 39750 },
  { id: 'v3', name: 'TechVision Inc', email: 'invoices@techvision.com', totalInvoices: 2, totalAmount: 30600 },
  { id: 'v4', name: 'Design Studio', email: 'admin@designstudio.co', totalInvoices: 1, totalAmount: 5600 },
  { id: 'v5', name: 'CloudNet Services', email: 'billing@cloudnet.io', totalInvoices: 2, totalAmount: 22700 },
];

function getDemoInvoices(): Invoice[] {
  return [
    {
      id: 'demo-inv-001', number: 'INV-2026-001', vendor: 'Acme Corp', vendorId: 'v1',
      status: 'paid', amount: 12500, currency: 'USD',
      issueDate: '2026-01-05', dueDate: '2026-02-05', paidDate: '2026-01-28',
      description: 'Consulting services - January 2026',
      lineItems: [
        { id: 'li-001', description: 'Strategy consulting (40 hrs)', quantity: 40, unitPrice: 250, total: 10000 },
        { id: 'li-002', description: 'Market research report', quantity: 1, unitPrice: 2500, total: 2500 },
      ],
      comments: [
        { id: 'c-001', userId: 'demo-user-001', userName: 'Sarah Mitchell', text: 'Approved and processed for payment.', createdAt: '2026-01-25T14:30:00Z' },
      ],
      approvalStep: 5, tags: ['consulting'], attachments: [],
    },
    {
      id: 'demo-inv-002', number: 'INV-2026-002', vendor: 'Global Media', vendorId: 'v2',
      status: 'paid', amount: 8750, currency: 'USD',
      issueDate: '2026-01-10', dueDate: '2026-02-10', paidDate: '2026-02-01',
      description: 'Digital advertising campaign Q1',
      lineItems: [
        { id: 'li-003', description: 'Google Ads management', quantity: 1, unitPrice: 4500, total: 4500 },
        { id: 'li-004', description: 'Social media campaign', quantity: 1, unitPrice: 3250, total: 3250 },
        { id: 'li-005', description: 'Analytics report', quantity: 1, unitPrice: 1000, total: 1000 },
      ],
      comments: [],
      approvalStep: 5, tags: ['marketing'], attachments: [],
    },
    {
      id: 'demo-inv-003', number: 'INV-2026-003', vendor: 'TechVision Inc', vendorId: 'v3',
      status: 'approved', amount: 23400, currency: 'USD',
      issueDate: '2026-01-15', dueDate: '2026-02-15',
      description: 'Enterprise software license renewal',
      lineItems: [
        { id: 'li-006', description: 'Annual license - Enterprise tier', quantity: 1, unitPrice: 18000, total: 18000 },
        { id: 'li-007', description: 'Premium support add-on', quantity: 1, unitPrice: 5400, total: 5400 },
      ],
      comments: [
        { id: 'c-002', userId: 'demo-user-001', userName: 'Sarah Mitchell', text: 'License renewal approved. Please proceed with payment.', createdAt: '2026-02-10T09:15:00Z' },
      ],
      approvalStep: 5, tags: ['software'], attachments: [],
    },
    {
      id: 'demo-inv-004', number: 'INV-2026-004', vendor: 'Design Studio', vendorId: 'v4',
      status: 'pending', amount: 5600, currency: 'USD',
      issueDate: '2026-01-20', dueDate: '2026-02-20',
      description: 'Brand refresh - Phase 1',
      lineItems: [
        { id: 'li-008', description: 'Logo redesign', quantity: 1, unitPrice: 3500, total: 3500 },
        { id: 'li-009', description: 'Brand guidelines document', quantity: 1, unitPrice: 2100, total: 2100 },
      ],
      comments: [
        { id: 'c-003', userId: 'u-002', userName: 'John Martinez', text: 'Waiting for final mockups before approval.', createdAt: '2026-02-15T11:45:00Z' },
      ],
      approvalStep: 2, tags: ['consulting'], attachments: [],
    },
    {
      id: 'demo-inv-005', number: 'INV-2026-005', vendor: 'CloudNet Services', vendorId: 'v5',
      status: 'overdue', amount: 18200, currency: 'USD',
      issueDate: '2025-12-01', dueDate: '2025-12-31',
      description: 'Cloud infrastructure - December 2025',
      lineItems: [
        { id: 'li-010', description: 'AWS hosting (monthly)', quantity: 1, unitPrice: 12500, total: 12500 },
        { id: 'li-011', description: 'CDN and bandwidth', quantity: 1, unitPrice: 3200, total: 3200 },
        { id: 'li-012', description: 'Database cluster', quantity: 1, unitPrice: 2500, total: 2500 },
      ],
      comments: [
        { id: 'c-004', userId: 'demo-user-001', userName: 'Sarah Mitchell', text: 'Payment overdue. Please escalate.', createdAt: '2026-01-15T08:00:00Z' },
      ],
      approvalStep: 5, tags: ['infrastructure'], attachments: [],
    },
    {
      id: 'demo-inv-006', number: 'INV-2026-006', vendor: 'Acme Corp', vendorId: 'v1',
      status: 'pending', amount: 9800, currency: 'USD',
      issueDate: '2026-02-01', dueDate: '2026-03-01',
      description: 'Consulting services - February 2026',
      lineItems: [
        { id: 'li-013', description: 'Strategic planning workshop', quantity: 2, unitPrice: 3500, total: 7000 },
        { id: 'li-014', description: 'Follow-up report', quantity: 1, unitPrice: 2800, total: 2800 },
      ],
      comments: [],
      approvalStep: 1, tags: ['consulting'], attachments: [],
    },
    {
      id: 'demo-inv-007', number: 'INV-2026-007', vendor: 'Global Media', vendorId: 'v2',
      status: 'paid', amount: 14300, currency: 'USD',
      issueDate: '2025-12-15', dueDate: '2026-01-15', paidDate: '2026-01-10',
      description: 'PR campaign - Holiday season',
      lineItems: [
        { id: 'li-015', description: 'Press release distribution', quantity: 5, unitPrice: 1200, total: 6000 },
        { id: 'li-016', description: 'Media monitoring (3 months)', quantity: 3, unitPrice: 1500, total: 4500 },
        { id: 'li-017', description: 'Influencer partnerships', quantity: 1, unitPrice: 3800, total: 3800 },
      ],
      comments: [],
      approvalStep: 5, tags: ['marketing'], attachments: [],
    },
    {
      id: 'demo-inv-008', number: 'INV-2026-008', vendor: 'TechVision Inc', vendorId: 'v3',
      status: 'disputed', amount: 7200, currency: 'USD',
      issueDate: '2026-01-25', dueDate: '2026-02-25',
      description: 'Custom integration development',
      lineItems: [
        { id: 'li-018', description: 'API integration (24 hrs)', quantity: 24, unitPrice: 200, total: 4800 },
        { id: 'li-019', description: 'QA and testing', quantity: 12, unitPrice: 200, total: 2400 },
      ],
      comments: [
        { id: 'c-005', userId: 'demo-user-001', userName: 'Sarah Mitchell', text: 'Hours billed exceed agreed scope. Disputing 12 hrs.', createdAt: '2026-02-12T16:20:00Z' },
        { id: 'c-006', userId: 'u-003', userName: 'TechVision Support', text: 'We will review and provide updated invoice.', createdAt: '2026-02-13T10:00:00Z' },
      ],
      approvalStep: 3, tags: ['software'], attachments: [],
    },
    {
      id: 'demo-inv-009', number: 'INV-2026-009', vendor: 'Acme Corp', vendorId: 'v1',
      status: 'draft', amount: 5500, currency: 'USD',
      issueDate: '2026-02-18', dueDate: '2026-03-18',
      description: 'Compliance audit preparation',
      lineItems: [
        { id: 'li-020', description: 'Document review (20 hrs)', quantity: 20, unitPrice: 175, total: 3500 },
        { id: 'li-021', description: 'Compliance report', quantity: 1, unitPrice: 2000, total: 2000 },
      ],
      comments: [],
      approvalStep: 0, tags: ['consulting'], attachments: [],
    },
    {
      id: 'demo-inv-010', number: 'INV-2026-010', vendor: 'CloudNet Services', vendorId: 'v5',
      status: 'paid', amount: 4500, currency: 'USD',
      issueDate: '2025-11-20', dueDate: '2025-12-20', paidDate: '2025-12-18',
      description: 'SSL certificates and domain renewals',
      lineItems: [
        { id: 'li-022', description: 'Wildcard SSL certificate (2 yr)', quantity: 1, unitPrice: 2500, total: 2500 },
        { id: 'li-023', description: 'Domain renewals (5 domains)', quantity: 5, unitPrice: 400, total: 2000 },
      ],
      comments: [],
      approvalStep: 5, tags: ['infrastructure'], attachments: [],
    },
  ];
}

// ── Safe query helper ──
async function safeQuery<T>(fn: () => Promise<{ data: T | null; error: any }>): Promise<T | null> {
  try {
    const { data, error } = await fn();
    if (error) {
      console.warn('[invoiceService] Query error:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn('[invoiceService] Query failed:', err);
    return null;
  }
}

// ── Service ──

export const invoiceService = {
  /** List all invoices with optional filters */
  async list(params?: { status?: string; search?: string; vendor?: string }): Promise<Invoice[]> {
    // Try Supabase first
    try {
      let query = supabase
        .from('invoices')
        .select(`
          *,
          vendors ( name ),
          invoice_line_items ( * ),
          invoice_comments ( *, profiles:user_id ( full_name, avatar_url ) )
        `)
        .order('created_at', { ascending: false });

      if (params?.status && params.status !== 'all') {
        query = query.eq('status', params.status);
      }
      if (params?.vendor) {
        query = query.eq('vendor_id', params.vendor);
      }
      if (params?.search) {
        query = query.or(`number.ilike.%${params.search}%,description.ilike.%${params.search}%`);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map(mapInvoice);
      }
    } catch {
      // Fall through to demo
    }

    // Return demo data with client-side filtering
    let demo = getDemoInvoices();
    if (params?.status && params.status !== 'all') {
      demo = demo.filter(i => i.status === params.status);
    }
    if (params?.vendor) {
      demo = demo.filter(i => i.vendorId === params.vendor);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      demo = demo.filter(i =>
        i.number.toLowerCase().includes(q) ||
        (i.description || '').toLowerCase().includes(q) ||
        i.vendor.toLowerCase().includes(q)
      );
    }
    return demo;
  },

  /** Get single invoice by ID */
  async getById(id: string): Promise<Invoice | null> {
    // Try Supabase first
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select(`
          *,
          vendors ( name ),
          invoice_line_items ( * ),
          invoice_comments ( *, profiles:user_id ( full_name, avatar_url ) )
        `)
        .eq('id', id)
        .single();

      if (!error && data) {
        return mapInvoice(data);
      }
    } catch {
      // Fall through
    }

    // Check demo data
    const demo = getDemoInvoices().find(i => i.id === id);
    return demo || null;
  },

  /** Create a new invoice with line items */
  async create(input: {
    vendorId: string;
    description?: string;
    currency?: string;
    issueDate: string;
    dueDate: string;
    tags?: string[];
    lineItems: { description: string; quantity: number; unitPrice: number }[];
  }): Promise<Invoice> {
    // Try Supabase first
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { count } = await supabase
          .from('invoices')
          .select('*', { count: 'exact', head: true });
        const nextNum = String((count || 0) + 1).padStart(3, '0');
        const invoiceNumber = `INV-${new Date().getFullYear()}-${nextNum}`;
        const amount = input.lineItems.reduce((sum, li) => sum + li.quantity * li.unitPrice, 0);

        const { data: invoice, error: invoiceErr } = await supabase
          .from('invoices')
          .insert({
            number: invoiceNumber,
            vendor_id: input.vendorId,
            status: 'draft',
            amount,
            currency: input.currency || 'USD',
            issue_date: input.issueDate,
            due_date: input.dueDate,
            description: input.description || null,
            tags: input.tags || [],
            created_by: user.id,
          })
          .select()
          .single();

        if (!invoiceErr && invoice) {
          const lineItemsData = input.lineItems.map((li) => ({
            invoice_id: invoice.id,
            description: li.description,
            quantity: li.quantity,
            unit_price: li.unitPrice,
            total: li.quantity * li.unitPrice,
          }));
          await supabase.from('invoice_line_items').insert(lineItemsData);
          await supabase.from('activity_log').insert({
            type: 'invoice',
            title: 'New Invoice Created',
            description: `${invoiceNumber} created — $${amount.toLocaleString()}`,
            user_name: user.email,
            icon: 'FileText',
          });
          return (await this.getById(invoice.id))!;
        }
      }
    } catch {
      // Fall through to demo mode
    }

    // Demo mode: create in-memory invoice
    const amount = input.lineItems.reduce((sum, li) => sum + li.quantity * li.unitPrice, 0);
    const vendor = DEMO_VENDORS.find(v => v.id === input.vendorId);
    const inv: Invoice = {
      id: `demo-new-${Date.now()}`,
      number: `INV-${new Date().getFullYear()}-${String(getDemoInvoices().length + 1).padStart(3, '0')}`,
      vendor: vendor?.name || 'Unknown',
      vendorId: input.vendorId,
      status: 'draft',
      amount,
      currency: input.currency || 'USD',
      issueDate: input.issueDate,
      dueDate: input.dueDate,
      description: input.description,
      lineItems: input.lineItems.map((li, i) => ({
        id: `new-li-${i}`,
        description: li.description,
        quantity: li.quantity,
        unitPrice: li.unitPrice,
        total: li.quantity * li.unitPrice,
      })),
      comments: [],
      approvalStep: 0,
      tags: input.tags || [],
      attachments: [],
    };
    return inv;
  },

  /** Approve an invoice */
  async approve(id: string): Promise<Invoice> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: current } = await supabase
          .from('invoices')
          .select('approval_step, number, amount')
          .eq('id', id)
          .single();

        if (current) {
          const newStep = Math.min(current.approval_step + 1, 5);
          const newStatus = newStep >= 5 ? 'approved' : 'pending';
          await supabase.from('invoices').update({ approval_step: newStep, status: newStatus }).eq('id', id);
          await supabase.from('invoice_comments').insert({ invoice_id: id, user_id: user.id, text: `Approved (step ${newStep}/5)` });
          return (await this.getById(id))!;
        }
      }
    } catch {
      // Fall through
    }

    // Demo mode
    const inv = getDemoInvoices().find(i => i.id === id);
    if (inv) {
      inv.approvalStep = Math.min(inv.approvalStep + 1, 5);
      if (inv.approvalStep >= 5) inv.status = 'approved';
    }
    return inv || getDemoInvoices()[0];
  },

  /** Reject an invoice */
  async reject(id: string, reason: string): Promise<Invoice> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('invoices').update({ status: 'disputed' }).eq('id', id);
        await supabase.from('invoice_comments').insert({ invoice_id: id, user_id: user.id, text: `Rejected: ${reason}` });
        return (await this.getById(id))!;
      }
    } catch {
      // Fall through
    }
    const inv = getDemoInvoices().find(i => i.id === id);
    if (inv) inv.status = 'disputed';
    return inv || getDemoInvoices()[0];
  },

  /** Add a comment to an invoice */
  async addComment(invoiceId: string, text: string): Promise<InvoiceComment> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('invoice_comments')
          .insert({ invoice_id: invoiceId, user_id: user.id, text })
          .select('*, profiles:user_id ( full_name, avatar_url )')
          .single();
        if (!error && data) return mapComment(data);
      }
    } catch {
      // Fall through
    }
    return {
      id: `demo-comment-${Date.now()}`,
      userId: 'demo-user-001',
      userName: 'Sarah Mitchell',
      text,
      createdAt: new Date().toISOString(),
    };
  },

  /** Update invoice status */
  async updateStatus(id: string, status: string): Promise<void> {
    try {
      await supabase
        .from('invoices')
        .update({ status, paid_date: status === 'paid' ? new Date().toISOString().split('T')[0] : undefined })
        .eq('id', id);
    } catch {
      // Demo mode: no-op
    }
  },

  /** Get all vendors */
  async getVendors(): Promise<Vendor[]> {
    try {
      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .order('name');
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch {
      // Fall through
    }
    return DEMO_VENDORS;
  },
};
