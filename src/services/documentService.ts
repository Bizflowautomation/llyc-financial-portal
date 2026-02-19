// ============================================================
// Document Service – Supabase Storage + DB with demo fallback
// ============================================================
import { supabase } from '@/lib/supabase';
import type { Document } from '@/types';

function mapDocument(row: any): Document {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    size: Number(row.size),
    type: row.mime_type || row.type,
    uploadedAt: row.created_at || row.uploadedAt,
    uploadedBy: row.profiles?.full_name || row.uploadedBy || 'Unknown',
    status: row.status,
    aiStatus: row.ai_status || row.aiStatus || undefined,
    aiInsights: row.ai_insights || row.aiInsights || undefined,
    url: row.url || undefined,
    tags: row.tags || [],
  };
}

// ── Demo Documents ──
function getDemoDocuments(): Document[] {
  return [
    { id: 'doc-001', name: 'W-9 Form - Acme Corp.pdf', category: 'w9', size: 245000, type: 'application/pdf', uploadedAt: '2026-02-15T10:30:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Valid W-9 form. EIN: 12-3456789. Business name matches vendor record.', tags: ['acme', 'tax'] },
    { id: 'doc-002', name: 'Q4-2025-Financial-Report.pdf', category: 'reports', size: 1820000, type: 'application/pdf', uploadedAt: '2026-02-10T14:00:00Z', uploadedBy: 'John Martinez', status: 'ready', aiStatus: 'complete', aiInsights: 'Q4 2025 financial report. Revenue $2.4M, expenses $1.8M, net income $600K.', tags: ['quarterly', 'financial'] },
    { id: 'doc-003', name: 'MSA-GlobalMedia-2026.pdf', category: 'contracts', size: 890000, type: 'application/pdf', uploadedAt: '2026-02-08T09:15:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Master Service Agreement with Global Media. Term: Jan 2026 - Dec 2026. Total value: $150,000.', tags: ['global-media', 'contract'] },
    { id: 'doc-004', name: 'INV-2026-003-Receipt.pdf', category: 'receipts', size: 125000, type: 'application/pdf', uploadedAt: '2026-02-05T11:20:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Payment receipt for INV-2026-003. Amount: $23,400. Paid via wire transfer.', tags: ['techvision', 'receipt'] },
    { id: 'doc-005', name: '2025-Annual-Tax-Filing.pdf', category: 'tax', size: 3200000, type: 'application/pdf', uploadedAt: '2026-01-30T16:45:00Z', uploadedBy: 'John Martinez', status: 'ready', aiStatus: 'complete', aiInsights: 'Annual tax filing for FY2025. Total revenue reported: $9.2M. Deductions: $2.1M.', tags: ['tax', '2025', 'annual'] },
    { id: 'doc-006', name: 'CloudNet-SLA-Agreement.pdf', category: 'contracts', size: 567000, type: 'application/pdf', uploadedAt: '2026-01-25T08:30:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'SLA with CloudNet Services. 99.9% uptime guarantee. Penalty clause for downtime.', tags: ['cloudnet', 'sla'] },
    { id: 'doc-007', name: 'Expense-Report-Jan2026.xlsx', category: 'reports', size: 456000, type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', uploadedAt: '2026-02-01T13:00:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'January 2026 expense report. Total: $42,300. Top category: Software ($18K).', tags: ['expenses', 'monthly'] },
    { id: 'doc-008', name: 'W-9 Form - TechVision.pdf', category: 'w9', size: 238000, type: 'application/pdf', uploadedAt: '2026-01-20T10:00:00Z', uploadedBy: 'John Martinez', status: 'ready', aiStatus: 'complete', aiInsights: 'Valid W-9 form. EIN: 98-7654321. Business name matches vendor record.', tags: ['techvision', 'tax'] },
    { id: 'doc-009', name: 'Board-Meeting-Minutes-Feb.pdf', category: 'other', size: 345000, type: 'application/pdf', uploadedAt: '2026-02-17T15:30:00Z', uploadedBy: 'Sarah Mitchell', status: 'processing', aiStatus: 'processing', tags: ['board', 'minutes'] },
    { id: 'doc-010', name: 'INV-2026-001-Backup.pdf', category: 'invoices', size: 189000, type: 'application/pdf', uploadedAt: '2026-01-28T12:00:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Invoice backup for INV-2026-001. Acme Corp consulting. Amount: $12,500.', tags: ['acme', 'invoice'] },
  ];
}

export const documentService = {
  /** List all documents with optional category filter */
  async list(category?: string): Promise<Document[]> {
    try {
      let query = supabase
        .from('documents')
        .select('*, profiles:uploaded_by ( full_name )')
        .order('created_at', { ascending: false });

      if (category && category !== 'all') {
        query = query.eq('category', category);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map(mapDocument);
      }
    } catch {
      // Fall through to demo
    }

    // Demo fallback
    let docs = getDemoDocuments();
    if (category && category !== 'all') {
      docs = docs.filter(d => d.category === category);
    }
    return docs;
  },

  /** Get a single document by ID */
  async getById(id: string): Promise<Document | null> {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*, profiles:uploaded_by ( full_name )')
        .eq('id', id)
        .single();
      if (!error && data) return mapDocument(data);
    } catch {
      // Fall through
    }
    return getDemoDocuments().find(d => d.id === id) || null;
  },

  /** Upload a file to Supabase Storage + create DB record */
  async upload(file: File, category: string = 'other'): Promise<Document> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const timestamp = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storagePath = `${user.id}/${timestamp}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(storagePath, file, { contentType: file.type, upsert: false });

        if (!uploadError) {
          const { data: doc, error: dbError } = await supabase
            .from('documents')
            .insert({
              name: file.name,
              category,
              size: file.size,
              mime_type: file.type,
              storage_path: storagePath,
              uploaded_by: user.id,
              status: 'processing',
              ai_status: 'pending',
            })
            .select('*, profiles:uploaded_by ( full_name )')
            .single();

          if (!dbError && doc) {
            setTimeout(async () => {
              await supabase.from('documents').update({ status: 'ready', ai_status: 'complete' }).eq('id', doc.id);
            }, 3000);
            return mapDocument(doc);
          }
        }
      }
    } catch {
      // Fall through to demo
    }

    // Demo mode: return mock uploaded document
    return {
      id: `demo-upload-${Date.now()}`,
      name: file.name,
      category: category as any,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'Sarah Mitchell',
      status: 'processing',
      aiStatus: 'processing',
      tags: [],
    };
  },

  /** Delete a document */
  async delete(id: string): Promise<void> {
    try {
      const { data: doc } = await supabase.from('documents').select('storage_path').eq('id', id).single();
      if (doc?.storage_path) {
        await supabase.storage.from('documents').remove([doc.storage_path]);
      }
      await supabase.from('documents').delete().eq('id', id);
    } catch {
      // Demo mode: no-op
    }
  },

  /** Get a signed download URL for a document */
  async getDownloadUrl(storagePath: string): Promise<string> {
    try {
      const { data, error } = await supabase.storage.from('documents').createSignedUrl(storagePath, 3600);
      if (!error && data) return data.signedUrl;
    } catch {
      // Fall through
    }
    return '#';
  },

  /** Update document category */
  async updateCategory(id: string, category: string): Promise<void> {
    try {
      await supabase.from('documents').update({ category }).eq('id', id);
    } catch {
      // Demo mode: no-op
    }
  },
};
