import { mockInvoices } from '@/data/mock';
import type { Invoice, InvoiceFilters } from '@/types';

// Simulated service – in production this would call real APIs
export const invoiceService = {
  async getAll(filters?: Partial<InvoiceFilters>): Promise<Invoice[]> {
    await new Promise((r) => setTimeout(r, 300));
    let result = [...mockInvoices];

    if (filters) {
      if (filters.status && filters.status !== 'all') {
        result = result.filter((i) => i.status === filters.status);
      }
      if (filters.vendor) {
        result = result.filter((i) => i.vendor.toLowerCase().includes(filters.vendor!.toLowerCase()));
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(
          (i) =>
            i.number.toLowerCase().includes(q) ||
            i.vendor.toLowerCase().includes(q) ||
            i.description?.toLowerCase().includes(q)
        );
      }
      if (filters.dateFrom) {
        result = result.filter((i) => i.issueDate >= filters.dateFrom!);
      }
      if (filters.dateTo) {
        result = result.filter((i) => i.issueDate <= filters.dateTo!);
      }
      if (filters.sortBy) {
        const dir = filters.sortDir === 'desc' ? -1 : 1;
        result.sort((a, b) => {
          switch (filters.sortBy) {
            case 'amount': return (a.amount - b.amount) * dir;
            case 'date': return (new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime()) * dir;
            case 'vendor': return a.vendor.localeCompare(b.vendor) * dir;
            case 'status': return a.status.localeCompare(b.status) * dir;
            default: return a.number.localeCompare(b.number) * dir;
          }
        });
      }
    }
    return result;
  },

  async getById(id: string): Promise<Invoice | undefined> {
    await new Promise((r) => setTimeout(r, 200));
    return mockInvoices.find((i) => i.id === id);
  },

  async approve(id: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 500));
    const inv = mockInvoices.find((i) => i.id === id);
    if (inv) {
      inv.status = 'approved';
      inv.approvalStep = Math.min(inv.approvalStep + 1, 5);
    }
  },

  async addComment(id: string, text: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 300));
    const inv = mockInvoices.find((i) => i.id === id);
    if (inv) {
      inv.comments.push({
        id: 'c' + Date.now(),
        userId: 'u1',
        userName: 'Sarah Mitchell',
        text,
        createdAt: new Date().toISOString(),
      });
    }
  },
};
