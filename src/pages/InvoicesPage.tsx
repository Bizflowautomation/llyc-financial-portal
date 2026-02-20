import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { InvoiceForm } from '@/components/forms/InvoiceForm';
import { DateRangePicker } from '@/components/forms/DateRangePicker';
import { Skeleton } from '@/components/ui/Skeleton';
import { useInvoices, useVendors, useCreateInvoice } from '@/hooks/useApi';
import { formatCurrency, formatDate, cn } from '@/utils';
import type { InvoiceStatus, Invoice } from '@/types';
import {
  Search, Filter, Download, Plus, ChevronDown, ChevronUp,
  ArrowUpDown, X, CheckCircle, AlertCircle,
} from 'lucide-react';

// ── CSV helper ──
function downloadCSV(rows: Record<string, any>[], filename: string) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers.map((h) => {
        const val = row[h];
        const str = String(val ?? '');
        return str.includes(',') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      }).join(',')
    ),
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const statusOptions: { value: InvoiceStatus | 'all'; label: string }[] = [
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
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    status: 'all' as InvoiceStatus | 'all',
    vendor: '',
    dateFrom: '',
    dateTo: '',
    amountMin: '',
    amountMax: '',
    sortBy: 'date' as string,
    sortDir: 'desc' as 'asc' | 'desc',
  });

  // Fetch from Supabase
  const { data: invoices = [], isLoading } = useInvoices({
    status: filters.status !== 'all' ? filters.status : undefined,
    search: filters.search || undefined,
  });
  const { data: vendors = [] } = useVendors();
  const createInvoice = useCreateInvoice();

  // Client-side filtering for additional filters
  const filtered = useMemo(() => {
    let result = [...invoices];

    if (filters.vendor) {
      result = result.filter((i) => i.vendorId === filters.vendor);
    }
    if (filters.dateFrom) {
      result = result.filter((i) => i.issueDate >= filters.dateFrom);
    }
    if (filters.dateTo) {
      result = result.filter((i) => i.issueDate <= filters.dateTo);
    }
    if (filters.amountMin) {
      result = result.filter((i) => i.amount >= Number(filters.amountMin));
    }
    if (filters.amountMax) {
      result = result.filter((i) => i.amount <= Number(filters.amountMax));
    }

    // Sort
    result.sort((a, b) => {
      const dir = filters.sortDir === 'asc' ? 1 : -1;
      switch (filters.sortBy) {
        case 'amount': return (a.amount - b.amount) * dir;
        case 'date': return (new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime()) * dir;
        case 'vendor': return a.vendor.localeCompare(b.vendor) * dir;
        case 'status': return a.status.localeCompare(b.status) * dir;
        case 'number': return a.number.localeCompare(b.number) * dir;
        default: return 0;
      }
    });

    return result;
  }, [invoices, filters]);

  const stats = useMemo(() => ({
    total: filtered.length,
    totalAmount: filtered.reduce((s, i) => s + i.amount, 0),
    pending: filtered.filter((i) => i.status === 'pending').length,
    overdue: filtered.filter((i) => i.status === 'overdue').length,
  }), [filtered]);

  const toggleSort = (col: string) => {
    setFilters((f) => ({
      ...f,
      sortBy: col,
      sortDir: f.sortBy === col && f.sortDir === 'asc' ? 'desc' : 'asc',
    }));
  };

  const SortIcon = ({ col }: { col: string }) => {
    if (filters.sortBy !== col) return <ArrowUpDown className="w-3 h-3 text-content-muted" />;
    return filters.sortDir === 'asc'
      ? <ChevronUp className="w-3 h-3 text-brand-red" />
      : <ChevronDown className="w-3 h-3 text-brand-red" />;
  };

  const handleCreateInvoice = async (data: any) => {
    try {
      await createInvoice.mutateAsync({
        vendorId: data.vendorId,
        description: data.description,
        currency: data.currency,
        issueDate: data.issueDate,
        dueDate: data.dueDate,
        tags: data.tags || [],
        lineItems: data.lineItems.map((li: any) => ({
          description: li.description,
          quantity: li.quantity,
          unitPrice: li.unitPrice,
        })),
      });
      setShowCreateModal(false);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to create invoice');
    }
  };

  const handleExport = () => {
    if (filtered.length === 0) return;
    const rows = filtered.map((inv) => ({
      'Invoice #': inv.number,
      Vendor: inv.vendor,
      Amount: inv.amount,
      Status: inv.status,
      'Issue Date': inv.issueDate,
      'Due Date': inv.dueDate,
      Currency: inv.currency,
    }));
    downloadCSV(rows, `invoices_export_${new Date().toISOString().split('T')[0]}.csv`);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Success toast */}
      {showSuccessToast && (
        <div className="fixed top-4 right-4 z-50 bg-success text-white px-4 py-3 rounded-lg shadow-elevated flex items-center gap-2 animate-slideIn">
          <CheckCircle className="w-4 h-4" />
          <span className="text-sm font-medium">Invoice created successfully!</span>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
          <p className="text-xs text-content-tertiary font-medium">Total Invoices</p>
          <p className="text-xl font-bold text-content-primary font-mono mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
          <p className="text-xs text-content-tertiary font-medium">Total Value</p>
          <p className="text-xl font-bold text-content-primary font-mono mt-1">{formatCurrency(stats.totalAmount)}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
          <p className="text-xs text-content-tertiary font-medium">Pending Review</p>
          <p className="text-xl font-bold text-warning font-mono mt-1">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
          <p className="text-xs text-content-tertiary font-medium">Overdue</p>
          <p className="text-xl font-bold text-danger font-mono mt-1">{stats.overdue}</p>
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
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={<Download className="w-3.5 h-3.5" />}
                onClick={handleExport}
              >
                Export
              </Button>
              <Button
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => setShowCreateModal(true)}
              >
                New Invoice
              </Button>
            </div>
          </div>

          {/* Status filter pills */}
          <div className="flex flex-wrap gap-1.5">
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilters((f) => ({ ...f, status: opt.value }))}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-full transition-all border',
                  filters.status === opt.value
                    ? 'bg-navy-700 text-white border-navy-700'
                    : 'bg-white text-content-secondary border-gray-200 hover:border-gray-400'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Extended filters */}
          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100 animate-fadeIn">
              <div>
                <label className="block text-xs font-medium text-content-tertiary mb-1">Vendor</label>
                <select
                  value={filters.vendor}
                  onChange={(e) => setFilters((f) => ({ ...f, vendor: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red"
                >
                  <option value="">All Vendors</option>
                  {vendors.map((v: any) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-content-tertiary mb-1">Date Range</label>
                <DateRangePicker
                  from={filters.dateFrom}
                  to={filters.dateTo}
                  onChange={(from, to) => setFilters((f) => ({ ...f, dateFrom: from, dateTo: to }))}
                />
              </div>
            </div>
          )}
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 rounded" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-t border-gray-100 bg-gray-50/50">
                  <th className="px-4 py-3 text-left">
                    <button onClick={() => toggleSort('number')} className="flex items-center gap-1 text-xs font-semibold text-content-tertiary uppercase">
                      Invoice <SortIcon col="number" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button onClick={() => toggleSort('vendor')} className="flex items-center gap-1 text-xs font-semibold text-content-tertiary uppercase">
                      Vendor <SortIcon col="vendor" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button onClick={() => toggleSort('date')} className="flex items-center gap-1 text-xs font-semibold text-content-tertiary uppercase">
                      Date <SortIcon col="date" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <button onClick={() => toggleSort('amount')} className="flex items-center gap-1 text-xs font-semibold text-content-tertiary uppercase ml-auto">
                      Amount <SortIcon col="amount" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <button onClick={() => toggleSort('status')} className="flex items-center gap-1 text-xs font-semibold text-content-tertiary uppercase">
                      Status <SortIcon col="status" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-content-tertiary uppercase">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => navigate(`/invoices/${inv.id}`)}
                    className="hover:bg-gray-50/50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3.5">
                      <span className="text-sm font-medium text-content-primary font-mono">{inv.number}</span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-content-secondary">{inv.vendor}</td>
                    <td className="px-4 py-3.5 text-sm text-content-secondary">{formatDate(inv.issueDate)}</td>
                    <td className="px-4 py-3.5 text-sm font-medium text-content-primary text-right font-mono">
                      {formatCurrency(inv.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={inv.status} size="sm" />
                    </td>
                    <td className="px-4 py-3.5 text-sm text-content-secondary">{formatDate(inv.dueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-sm text-content-muted">No invoices found</p>
                <button
                  onClick={() => setFilters((f) => ({ ...f, search: '', status: 'all', vendor: '' }))}
                  className="text-sm text-brand-red hover:underline mt-2"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        )}

        <div className="px-4 py-3 border-t border-gray-100 text-xs text-content-muted">
          Showing {filtered.length} invoice{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Create invoice modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Invoice"
        size="lg"
      >
        <InvoiceForm
          onSubmit={handleCreateInvoice}
          onCancel={() => setShowCreateModal(false)}
          vendors={vendors}
          isSubmitting={createInvoice.isPending}
        />
      </Modal>
    </div>
  );
}
