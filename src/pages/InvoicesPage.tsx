import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { DateRangePicker } from '@/components/forms/DateRangePicker';
import { InvoiceForm } from '@/components/forms/InvoiceForm';
import { mockInvoices, mockVendors } from '@/data/mock';
import { formatCurrency, formatDate, generateId, cn } from '@/utils';
import type { InvoiceStatus, InvoiceFilters, Invoice } from '@/types';
import {
  Search, Filter, Plus, ChevronUp, ChevronDown, Download,
  ArrowUpDown, X, CheckCircle,
} from 'lucide-react';

const statuses: { value: InvoiceStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'disputed', label: 'Disputed' },
];

export function InvoicesPage() {
  const navigate = useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const [showNewInvoice, setShowNewInvoice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [invoices, setInvoices] = useState<Invoice[]>([...mockInvoices]);

  const [filters, setFilters] = useState<InvoiceFilters>({
    search: '',
    status: 'all',
    vendor: '',
    dateFrom: '',
    dateTo: '',
    amountMin: '',
    amountMax: '',
    sortBy: 'date',
    sortDir: 'desc',
  });

  const filtered = useMemo(() => {
    let result = [...invoices];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (i) =>
          i.number.toLowerCase().includes(q) ||
          i.vendor.toLowerCase().includes(q) ||
          i.description?.toLowerCase().includes(q)
      );
    }
    if (filters.status !== 'all') {
      result = result.filter((i) => i.status === filters.status);
    }
    if (filters.vendor) {
      result = result.filter((i) => i.vendorId === filters.vendor);
    }
    if (filters.dateFrom) {
      result = result.filter((i) => i.issueDate >= filters.dateFrom);
    }
    if (filters.dateTo) {
      result = result.filter((i) => i.issueDate <= filters.dateTo);
    }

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

    return result;
  }, [filters, invoices]);

  const stats = useMemo(() => ({
    total: invoices.length,
    totalAmount: invoices.reduce((s, i) => s + i.amount, 0),
    pending: invoices.filter((i) => i.status === 'pending').length,
    overdue: invoices.filter((i) => i.status === 'overdue').length,
  }), [invoices]);

  const toggleSort = (col: InvoiceFilters['sortBy']) => {
    setFilters((f) => ({
      ...f,
      sortBy: col,
      sortDir: f.sortBy === col && f.sortDir === 'asc' ? 'desc' : 'asc',
    }));
  };

  const SortIcon = ({ col }: { col: InvoiceFilters['sortBy'] }) => {
    if (filters.sortBy !== col) return <ArrowUpDown className="w-3.5 h-3.5 text-content-muted" />;
    return filters.sortDir === 'asc'
      ? <ChevronUp className="w-3.5 h-3.5 text-brand-red" />
      : <ChevronDown className="w-3.5 h-3.5 text-brand-red" />;
  };

  const handleCreateInvoice = useCallback(async (data: {
    vendorId: string;
    description: string;
    issueDate: string;
    dueDate: string;
    currency: string;
    lineItems: { description: string; quantity: number; unitPrice: number }[];
    tags?: string;
    total: number;
  }) => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1200));

    const vendor = mockVendors.find((v) => v.id === data.vendorId);
    const invNumber = `INV-2026-${String(invoices.length + 1).padStart(3, '0')}`;
    const invId = 'inv-' + generateId();

    const newInvoice: Invoice = {
      id: invId,
      number: invNumber,
      vendor: vendor?.name || 'Unknown',
      vendorId: data.vendorId,
      status: 'draft',
      amount: data.total,
      currency: data.currency,
      issueDate: data.issueDate,
      dueDate: data.dueDate,
      description: data.description,
      lineItems: data.lineItems.map((li, idx) => ({
        id: `li-${generateId()}`,
        description: li.description,
        quantity: Number(li.quantity),
        unitPrice: Number(li.unitPrice),
        total: Number(li.quantity) * Number(li.unitPrice),
      })),
      comments: [],
      approvalStep: 0,
      tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
    };

    // Add to local state AND push to the shared mock array
    // so detail page can find it too
    mockInvoices.unshift(newInvoice);
    setInvoices([newInvoice, ...invoices]);

    setIsSubmitting(false);
    setShowNewInvoice(false);

    // Show success message
    setSuccessMessage(`Invoice ${invNumber} created successfully!`);
    setTimeout(() => setSuccessMessage(''), 4000);
  }, [invoices]);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Success toast */}
      {successMessage && (
        <div className="fixed top-20 right-6 z-50 animate-fadeIn">
          <div className="flex items-center gap-2 px-4 py-3 bg-success text-white rounded-lg shadow-elevated">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <p className="text-sm font-medium">{successMessage}</p>
            <button onClick={() => setSuccessMessage('')} className="ml-2 p-0.5 hover:bg-white/20 rounded">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-content-tertiary font-medium">Total Invoices</p>
          <p className="text-xl font-bold text-content-primary mt-1 font-mono">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-content-tertiary font-medium">Total Value</p>
          <p className="text-xl font-bold text-content-primary mt-1 font-mono">{formatCurrency(stats.totalAmount)}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-content-tertiary font-medium">Pending Review</p>
          <p className="text-xl font-bold text-amber-600 mt-1 font-mono">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-content-tertiary font-medium">Overdue</p>
          <p className="text-xl font-bold text-red-600 mt-1 font-mono">{stats.overdue}</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-card">
        <div className="p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
              <input
                type="text"
                placeholder="Search invoices..."
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all"
                aria-label="Search invoices"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={<Filter className="w-3.5 h-3.5" />}
                onClick={() => setShowFilters(!showFilters)}
              >
                Filters
                {(filters.status !== 'all' || filters.vendor || filters.dateFrom) && (
                  <span className="w-1.5 h-1.5 bg-brand-red rounded-full" />
                )}
              </Button>
              <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />}>
                Export
              </Button>
              <Button
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => setShowNewInvoice(true)}
              >
                New Invoice
              </Button>
            </div>
          </div>

          {/* Status filter pills */}
          <div className="flex flex-wrap gap-1.5">
            {statuses.map((s) => (
              <button
                key={s.value}
                onClick={() => setFilters((f) => ({ ...f, status: s.value }))}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded-full transition-all border',
                  filters.status === s.value
                    ? 'bg-navy-700 text-white border-navy-700'
                    : 'bg-white text-content-secondary border-gray-200 hover:border-gray-400'
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Extended filters */}
          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-gray-100 animate-fadeIn">
              <div>
                <label className="text-xs text-content-tertiary font-medium mb-1 block">Vendor</label>
                <select
                  value={filters.vendor}
                  onChange={(e) => setFilters((f) => ({ ...f, vendor: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red"
                >
                  <option value="">All Vendors</option>
                  {mockVendors.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-content-tertiary font-medium mb-1 block">Date Range</label>
                <DateRangePicker
                  from={filters.dateFrom}
                  to={filters.dateTo}
                  onFromChange={(v) => setFilters((f) => ({ ...f, dateFrom: v }))}
                  onToChange={(v) => setFilters((f) => ({ ...f, dateTo: v }))}
                />
              </div>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full" role="table">
            <thead>
              <tr className="border-t border-gray-100 bg-gray-50/50">
                {[
                  { key: 'number' as const, label: 'Invoice' },
                  { key: 'vendor' as const, label: 'Vendor' },
                  { key: 'date' as const, label: 'Date' },
                  { key: 'amount' as const, label: 'Amount' },
                  { key: 'status' as const, label: 'Status' },
                ].map((col) => (
                  <th
                    key={col.key}
                    className="px-4 py-3 text-left text-xs font-semibold text-content-tertiary uppercase tracking-wider cursor-pointer hover:text-content-primary transition-colors"
                    onClick={() => toggleSort(col.key)}
                  >
                    <span className="flex items-center gap-1">
                      {col.label} <SortIcon col={col.key} />
                    </span>
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                  Due
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((inv) => (
                <tr
                  key={inv.id}
                  onClick={() => navigate(`/invoices/${inv.id}`)}
                  className="hover:bg-gray-50/50 cursor-pointer transition-colors group"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/invoices/${inv.id}`)}
                >
                  <td className="px-4 py-3.5">
                    <span className="text-sm font-medium text-content-primary font-mono group-hover:text-brand-red transition-colors">
                      {inv.number}
                    </span>
                    {inv.description && (
                      <p className="text-xs text-content-muted mt-0.5 max-w-[200px] truncate">{inv.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-content-secondary">{inv.vendor}</td>
                  <td className="px-4 py-3.5 text-sm text-content-secondary">{formatDate(inv.issueDate)}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-content-primary font-mono">{formatCurrency(inv.amount)}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={inv.status} /></td>
                  <td className="px-4 py-3.5 text-sm text-content-secondary text-right">{formatDate(inv.dueDate)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <p className="text-sm text-content-tertiary">No invoices found matching your filters.</p>
                    <button
                      onClick={() => setFilters((f) => ({ ...f, search: '', status: 'all', vendor: '', dateFrom: '', dateTo: '' }))}
                      className="text-sm text-brand-red font-medium mt-2 hover:underline inline-flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> Clear filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-gray-100 text-xs text-content-muted">
          Showing {filtered.length} of {invoices.length} invoices
        </div>
      </div>

      {/* New Invoice Modal */}
      <Modal
        isOpen={showNewInvoice}
        onClose={() => setShowNewInvoice(false)}
        title="Create New Invoice"
        size="xl"
      >
        <InvoiceForm
          onSubmit={handleCreateInvoice}
          onCancel={() => setShowNewInvoice(false)}
          isSubmitting={isSubmitting}
        />
      </Modal>
    </div>
  );
}
