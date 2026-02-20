// ============================================================
// Document Service – Supabase Storage + DB with robust demo fallback
// ============================================================
import { supabase } from '@/lib/supabase';
import type { Document, DocumentCategory } from '@/types';

// ── Helper: race against a timeout (accepts PromiseLike for Supabase query builders) ──
function withTimeout<T>(promise: PromiseLike<T>, ms = 3000): Promise<T> {
  return Promise.race([
    Promise.resolve(promise),
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Query timeout')), ms)),
  ]);
}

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
    { id: 'doc-001', name: 'W-9 Form - Acme Corp.pdf', category: 'w9', size: 245000, type: 'application/pdf', uploadedAt: '2026-02-15T10:30:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Valid W-9 form. EIN: 12-3456789. Business name: Acme Corporation. Address: 123 Business Ave, New York, NY 10001. Matches vendor record.', tags: ['acme', 'tax'] },
    { id: 'doc-002', name: 'Q4-2025-Financial-Report.pdf', category: 'reports', size: 1820000, type: 'application/pdf', uploadedAt: '2026-02-10T14:00:00Z', uploadedBy: 'John Martinez', status: 'ready', aiStatus: 'complete', aiInsights: 'Q4 2025 financial report. Revenue: $2.4M (+12% YoY). Expenses: $1.8M. Net income: $600K. Profit margin: 25%. Top expense: Software licensing ($480K).', tags: ['quarterly', 'financial'] },
    { id: 'doc-003', name: 'MSA-GlobalMedia-2026.pdf', category: 'contracts', size: 890000, type: 'application/pdf', uploadedAt: '2026-02-08T09:15:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Master Service Agreement with Global Media Group. Term: Jan 1, 2026 — Dec 31, 2026. Total contract value: $150,000. Auto-renewal clause. 30-day termination notice required.', tags: ['global-media', 'contract'] },
    { id: 'doc-004', name: 'INV-2026-003-Receipt.pdf', category: 'receipts', size: 125000, type: 'application/pdf', uploadedAt: '2026-02-05T11:20:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Payment receipt for INV-2026-003 (TechVision Inc). Amount: $23,400.00. Payment method: Wire transfer. Reference: WIR-2026-0215. Date: Feb 5, 2026.', tags: ['techvision', 'receipt'] },
    { id: 'doc-005', name: '2025-Annual-Tax-Filing.pdf', category: 'tax', size: 3200000, type: 'application/pdf', uploadedAt: '2026-01-30T16:45:00Z', uploadedBy: 'John Martinez', status: 'ready', aiStatus: 'complete', aiInsights: 'Annual tax filing for FY2025. Total gross revenue: $9.2M. Total deductions: $2.1M. Taxable income: $7.1M. Estimated tax liability: $1.49M. Filing status: Corporation (C-Corp).', tags: ['tax', '2025', 'annual'] },
    { id: 'doc-006', name: 'CloudNet-SLA-Agreement.pdf', category: 'contracts', size: 567000, type: 'application/pdf', uploadedAt: '2026-01-25T08:30:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Service Level Agreement with CloudNet Services. Uptime guarantee: 99.9%. Response time SLA: Critical — 1hr, High — 4hr, Medium — 8hr. Penalty: 5% credit per 0.1% downtime below target.', tags: ['cloudnet', 'sla'] },
    { id: 'doc-007', name: 'Expense-Report-Jan2026.xlsx', category: 'reports', size: 456000, type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', uploadedAt: '2026-02-01T13:00:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'January 2026 expense report. Total expenses: $42,300. Breakdown — Software: $18,000 (43%), Infrastructure: $12,500 (30%), Consulting: $7,800 (18%), Other: $4,000 (9%).', tags: ['expenses', 'monthly'] },
    { id: 'doc-008', name: 'W-9 Form - TechVision.pdf', category: 'w9', size: 238000, type: 'application/pdf', uploadedAt: '2026-01-20T10:00:00Z', uploadedBy: 'John Martinez', status: 'ready', aiStatus: 'complete', aiInsights: 'Valid W-9 form. EIN: 98-7654321. Business name: TechVision Inc. Address: 456 Tech Blvd, San Francisco, CA 94105. Matches vendor record.', tags: ['techvision', 'tax'] },
    { id: 'doc-009', name: 'Board-Meeting-Minutes-Feb.pdf', category: 'other', size: 345000, type: 'application/pdf', uploadedAt: '2026-02-17T15:30:00Z', uploadedBy: 'Sarah Mitchell', status: 'processing', aiStatus: 'processing', tags: ['board', 'minutes'] },
    { id: 'doc-010', name: 'INV-2026-001-Backup.pdf', category: 'invoices', size: 189000, type: 'application/pdf', uploadedAt: '2026-01-28T12:00:00Z', uploadedBy: 'Sarah Mitchell', status: 'ready', aiStatus: 'complete', aiInsights: 'Invoice backup for INV-2026-001. Vendor: Acme Corp. Description: Consulting services — January 2026. Amount: $12,500.00. Status: Paid (Jan 28, 2026).', tags: ['acme', 'invoice'] },
  ];
}

// ── In-memory store for demo uploads, deletions, and category overrides ──
let demoUploads: Document[] = [];
let demoDeletedIds: Set<string> = new Set();
let demoCategoryOverrides: Map<string, DocumentCategory> = new Map();

export const documentService = {
  /** List all documents – ALWAYS returns all categories; page handles filtering */
  async list(_category?: string): Promise<Document[]> {
    // Try Supabase with timeout
    try {
      const query = supabase
        .from('documents')
        .select('*, profiles:uploaded_by ( full_name )')
        .order('created_at', { ascending: false });

      const result: any = await withTimeout(query);
      if (!result.error && result.data && result.data.length > 0) {
        return result.data.map(mapDocument);
      }
    } catch {
      // Fall through to demo
    }

    // Demo fallback — combine built-in + user-uploaded, minus deleted
    // Apply category overrides from move operations
    let docs = [...getDemoDocuments(), ...demoUploads]
      .filter(d => !demoDeletedIds.has(d.id))
      .map(d => {
        const override = demoCategoryOverrides.get(d.id);
        return override ? { ...d, category: override } : d;
      });

    // Sort by uploadedAt descending
    docs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    return docs;
  },

  /** Get a single document by ID */
  async getById(id: string): Promise<Document | null> {
    // Try Supabase with timeout
    try {
      const result: any = await withTimeout(
        supabase.from('documents').select('*, profiles:uploaded_by ( full_name )').eq('id', id).single()
      );
      if (!result.error && result.data) return mapDocument(result.data);
    } catch {
      // Fall through
    }
    // Check demo data
    const allDemos = [...getDemoDocuments(), ...demoUploads];
    const doc = allDemos.find(d => d.id === id) || null;
    if (doc) {
      const override = demoCategoryOverrides.get(doc.id);
      return override ? { ...doc, category: override } : doc;
    }
    return null;
  },

  /** Upload a file to Supabase Storage + create DB record */
  async upload(file: File, category: string = 'other'): Promise<Document> {
    // Try Supabase upload with timeout
    try {
      const authResult: any = await withTimeout(supabase.auth.getUser());
      const user = authResult?.data?.user;
      if (user) {
        const timestamp = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storagePath = `${user.id}/${timestamp}-${safeName}`;

        const uploadResult: any = await withTimeout(
          supabase.storage.from('documents').upload(storagePath, file, { contentType: file.type, upsert: false }),
          10000
        );

        if (!uploadResult.error) {
          const insertResult: any = await withTimeout(
            supabase.from('documents')
              .insert({
                name: file.name,
                category,
                size: file.size,
                mime_type: file.type,
                storage_path: storagePath,
                uploaded_by: user.id,
                status: 'processing',
                ai_status: 'pending',
              } as any)
              .select('*, profiles:uploaded_by ( full_name )')
              .single()
          );

          if (!insertResult.error && insertResult.data) {
            const doc = insertResult.data;
            setTimeout(async () => {
              try {
                await (supabase.from('documents').update({ status: 'ready', ai_status: 'complete' } as any).eq('id', doc.id) as any);
              } catch { /* ignore */ }
            }, 3000);
            return mapDocument(doc);
          }
        }
      }
    } catch {
      // Fall through to demo
    }

    // Demo mode: add to in-memory store so it persists across list() calls
    const newDoc: Document = {
      id: `demo-upload-${Date.now()}`,
      name: file.name,
      category: category as DocumentCategory,
      size: file.size,
      type: file.type || 'application/octet-stream',
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'Sarah Mitchell',
      status: 'processing',
      aiStatus: 'processing',
      tags: [],
    };
    demoUploads.push(newDoc);

    // Simulate AI processing completing after 3 seconds
    setTimeout(() => {
      const idx = demoUploads.findIndex(d => d.id === newDoc.id);
      if (idx >= 0) {
        demoUploads[idx] = {
          ...demoUploads[idx],
          status: 'ready',
          aiStatus: 'complete',
          aiInsights: `Document "${file.name}" has been analyzed. File type: ${file.type || 'unknown'}. Size: ${(file.size / 1024).toFixed(1)} KB. Category: ${category}. No issues detected.`,
        };
      }
    }, 3000);

    return newDoc;
  },

  /** Delete a document */
  async delete(id: string): Promise<void> {
    // Try Supabase delete with timeout
    try {
      const docResult: any = await withTimeout(
        supabase.from('documents').select('storage_path').eq('id', id).single()
      );
      if (docResult.data?.storage_path) {
        await withTimeout(
          supabase.storage.from('documents').remove([docResult.data.storage_path])
        );
      }
      await withTimeout(supabase.from('documents').delete().eq('id', id) as any);
      return;
    } catch {
      // Fall through to demo
    }

    // Demo mode: track deletion
    demoDeletedIds.add(id);
    // Also remove from uploads if it was a demo upload
    demoUploads = demoUploads.filter(d => d.id !== id);
    // Clean up category override
    demoCategoryOverrides.delete(id);
  },

  /** Get a signed download URL for a document */
  async getDownloadUrl(storagePath: string): Promise<string> {
    try {
      const { data, error } = await withTimeout(
        supabase.storage.from('documents').createSignedUrl(storagePath, 3600)
      );
      if (!error && data) return data.signedUrl;
    } catch {
      // Fall through
    }
    return '#';
  },

  /** Update document category (uses in-place override for demo mode) */
  async updateCategory(id: string, newCategory: string): Promise<void> {
    // Try Supabase with timeout
    try {
      const updateResult: any = await withTimeout(
        supabase.from('documents').update({ category: newCategory } as any).eq('id', id)
      );
      if (!updateResult.error) return;
    } catch {
      // Fall through
    }

    // Demo mode: store override so the same doc ID keeps working
    demoCategoryOverrides.set(id, newCategory as DocumentCategory);
    // Also update in uploads array if it was a demo upload
    const demoIdx = demoUploads.findIndex(d => d.id === id);
    if (demoIdx >= 0) {
      demoUploads[demoIdx] = { ...demoUploads[demoIdx], category: newCategory as DocumentCategory };
    }
  },

  /** Reset demo state (useful for testing) */
  resetDemoState() {
    demoUploads = [];
    demoDeletedIds = new Set();
    demoCategoryOverrides = new Map();
  },
};
