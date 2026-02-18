// ============================================================
// Invoice Service – Supabase integration
// ============================================================
import { supabase } from '@/lib/supabase';
import type { Invoice, InvoiceLineItem, InvoiceComment } from '@/types';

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
    currency: row.currency,
    issueDate: row.issue_date,
    dueDate: row.due_date,
    paidDate: row.paid_date || undefined,
    description: row.description || undefined,
    lineItems: (row.invoice_line_items || []).map(mapLineItem),
    comments: (row.invoice_comments || []).map(mapComment),
    approvalStep: row.approval_step,
    tags: row.tags || [],
    attachments: [],
  };
}

function mapLineItem(row: any): InvoiceLineItem {
  return {
    id: row.id,
    description: row.description,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    total: Number(row.total),
    category: row.category || undefined,
  };
}

function mapComment(row: any): InvoiceComment {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.profiles?.full_name || 'Unknown',
    userAvatar: row.profiles?.avatar_url || undefined,
    text: row.text,
    createdAt: row.created_at,
  };
}

// ── Service ──

export const invoiceService = {
  /** List all invoices with optional filters */
  async list(params?: { status?: string; search?: string; vendor?: string }): Promise<Invoice[]> {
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
    if (error) throw new Error(error.message);
    return (data || []).map(mapInvoice);
  },

  /** Get single invoice by ID */
  async getById(id: string): Promise<Invoice | null> {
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

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw new Error(error.message);
    }
    return mapInvoice(data);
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
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // Generate invoice number
    const { count } = await supabase
      .from('invoices')
      .select('*', { count: 'exact', head: true });
    const nextNum = String((count || 0) + 1).padStart(3, '0');
    const invoiceNumber = `INV-${new Date().getFullYear()}-${nextNum}`;

    // Calculate total
    const amount = input.lineItems.reduce(
      (sum, li) => sum + li.quantity * li.unitPrice, 0
    );

    // Insert invoice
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

    if (invoiceErr) throw new Error(invoiceErr.message);

    // Insert line items
    const lineItemsData = input.lineItems.map((li) => ({
      invoice_id: invoice.id,
      description: li.description,
      quantity: li.quantity,
      unit_price: li.unitPrice,
      total: li.quantity * li.unitPrice,
    }));

    const { error: liErr } = await supabase
      .from('invoice_line_items')
      .insert(lineItemsData);

    if (liErr) throw new Error(liErr.message);

    // Log activity
    await supabase.from('activity_log').insert({
      type: 'invoice',
      title: 'New Invoice Created',
      description: `${invoiceNumber} created — $${amount.toLocaleString()}`,
      user_name: user.email,
      icon: 'FileText',
    });

    // Fetch complete invoice
    return (await this.getById(invoice.id))!;
  },

  /** Approve an invoice (advance approval step) */
  async approve(id: string): Promise<Invoice> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // Fetch current invoice
    const { data: current } = await supabase
      .from('invoices')
      .select('approval_step, number, amount')
      .eq('id', id)
      .single();

    if (!current) throw new Error('Invoice not found');

    const newStep = Math.min(current.approval_step + 1, 5);
    const newStatus = newStep >= 5 ? 'approved' : 'pending';

    const { error } = await supabase
      .from('invoices')
      .update({ approval_step: newStep, status: newStatus })
      .eq('id', id);

    if (error) throw new Error(error.message);

    // Add approval comment
    await supabase.from('invoice_comments').insert({
      invoice_id: id,
      user_id: user.id,
      text: `Approved (step ${newStep}/5)`,
    });

    // Log activity
    await supabase.from('activity_log').insert({
      type: 'approval',
      title: 'Invoice Approved',
      description: `${current.number} approved (step ${newStep}/5)`,
      user_name: user.email,
      icon: 'CheckCircle',
    });

    return (await this.getById(id))!;
  },

  /** Reject an invoice */
  async reject(id: string, reason: string): Promise<Invoice> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('invoices')
      .update({ status: 'disputed' })
      .eq('id', id);

    if (error) throw new Error(error.message);

    // Add rejection comment
    await supabase.from('invoice_comments').insert({
      invoice_id: id,
      user_id: user.id,
      text: `Rejected: ${reason}`,
    });

    return (await this.getById(id))!;
  },

  /** Add a comment to an invoice */
  async addComment(invoiceId: string, text: string): Promise<InvoiceComment> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('invoice_comments')
      .insert({
        invoice_id: invoiceId,
        user_id: user.id,
        text,
      })
      .select('*, profiles:user_id ( full_name, avatar_url )')
      .single();

    if (error) throw new Error(error.message);
    return mapComment(data);
  },

  /** Update invoice status */
  async updateStatus(id: string, status: string): Promise<void> {
    const { error } = await supabase
      .from('invoices')
      .update({ status, paid_date: status === 'paid' ? new Date().toISOString().split('T')[0] : undefined })
      .eq('id', id);

    if (error) throw new Error(error.message);
  },

  /** Get all vendors */
  async getVendors(): Promise<any[]> {
    const { data, error } = await supabase
      .from('vendors')
      .select('*')
      .order('name');

    if (error) throw new Error(error.message);
    return data || [];
  },
};
