import { dashboardLayout, closeLayout } from './layout'

export const invoicesPage = () => dashboardLayout('Invoices', 'invoices', `
  <!-- Header Actions -->
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
    <div>
      <p class="text-sm text-content-tertiary mt-1">Manage and track all invoices</p>
    </div>
    <div class="flex items-center gap-2">
      <button onclick="exportInvoices()" class="px-3 py-2 border border-surface-tertiary rounded-lg text-sm font-medium text-content-secondary hover:bg-surface-primary transition-colors flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
        Export
      </button>
      <button class="px-4 py-2 bg-navy-700 hover:bg-navy-800 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
        New Invoice
      </button>
    </div>
  </div>

  <!-- Filters -->
  <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 p-4 mb-6 animate-fadeIn">
    <div class="flex flex-col lg:flex-row lg:items-center gap-3">
      <!-- Search -->
      <div class="flex-1 relative">
        <svg class="w-4 h-4 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input id="inv-search" type="text" placeholder="Search invoices by number, vendor, description..."
          class="w-full pl-10 pr-4 py-2 bg-surface-primary border border-surface-tertiary rounded-lg text-sm transition-all duration-200"
          oninput="filterInvoices()">
      </div>

      <!-- Status Filter -->
      <div class="flex flex-wrap items-center gap-2">
        <button class="inv-status-btn active px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200" data-status="all" onclick="setStatusFilter('all')">All</button>
        <button class="inv-status-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200" data-status="pending" onclick="setStatusFilter('pending')">
          <span class="w-1.5 h-1.5 rounded-full bg-warning inline-block mr-1"></span>Pending
        </button>
        <button class="inv-status-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200" data-status="approved" onclick="setStatusFilter('approved')">
          <span class="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block mr-1"></span>Approved
        </button>
        <button class="inv-status-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200" data-status="paid" onclick="setStatusFilter('paid')">
          <span class="w-1.5 h-1.5 rounded-full bg-success inline-block mr-1"></span>Paid
        </button>
        <button class="inv-status-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200" data-status="overdue" onclick="setStatusFilter('overdue')">
          <span class="w-1.5 h-1.5 rounded-full bg-danger inline-block mr-1"></span>Overdue
        </button>
        <button class="inv-status-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200" data-status="disputed" onclick="setStatusFilter('disputed')">
          <span class="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block mr-1"></span>Disputed
        </button>
        <button class="inv-status-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200" data-status="draft" onclick="setStatusFilter('draft')">
          <span class="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block mr-1"></span>Draft
        </button>
      </div>
    </div>
  </div>

  <!-- Invoice Summary -->
  <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
    <div class="bg-white rounded-lg p-3 shadow-card border border-surface-tertiary/50 text-center">
      <div class="text-xl font-bold text-content-primary font-mono" id="inv-total-count">—</div>
      <div class="text-[11px] text-content-muted mt-0.5">Total Invoices</div>
    </div>
    <div class="bg-white rounded-lg p-3 shadow-card border border-surface-tertiary/50 text-center">
      <div class="text-xl font-bold text-warning font-mono" id="inv-pending-amt">—</div>
      <div class="text-[11px] text-content-muted mt-0.5">Pending Amount</div>
    </div>
    <div class="bg-white rounded-lg p-3 shadow-card border border-surface-tertiary/50 text-center">
      <div class="text-xl font-bold text-success font-mono" id="inv-paid-amt">—</div>
      <div class="text-[11px] text-content-muted mt-0.5">Paid Amount</div>
    </div>
    <div class="bg-white rounded-lg p-3 shadow-card border border-surface-tertiary/50 text-center">
      <div class="text-xl font-bold text-danger font-mono" id="inv-overdue-amt">—</div>
      <div class="text-[11px] text-content-muted mt-0.5">Overdue Amount</div>
    </div>
  </div>

  <!-- Invoice Table -->
  <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden animate-fadeIn">
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead>
          <tr class="border-b border-surface-tertiary bg-surface-primary/50">
            <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider">
              <input type="checkbox" class="rounded border-surface-tertiary" onchange="toggleAllInvoices(this)">
            </th>
            <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider cursor-pointer hover:text-content-secondary" onclick="sortInvoices('number')">Invoice # ↕</th>
            <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider cursor-pointer hover:text-content-secondary" onclick="sortInvoices('vendor')">Vendor ↕</th>
            <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider hidden md:table-cell">Category</th>
            <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider cursor-pointer hover:text-content-secondary hidden sm:table-cell" onclick="sortInvoices('date')">Date ↕</th>
            <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider hidden lg:table-cell">Due Date</th>
            <th class="text-right px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider cursor-pointer hover:text-content-secondary" onclick="sortInvoices('amount')">Amount ↕</th>
            <th class="text-center px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider">Status</th>
            <th class="text-right px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody id="invoice-table-body" class="divide-y divide-surface-tertiary/50">
          <!-- Populated by JS -->
        </tbody>
      </table>
    </div>
    <!-- Pagination -->
    <div class="px-5 py-3 border-t border-surface-tertiary flex items-center justify-between">
      <div class="text-xs text-content-muted" id="inv-showing">Showing 0 invoices</div>
      <div class="flex items-center gap-1">
        <button class="px-3 py-1.5 rounded-lg text-xs font-medium bg-navy-700 text-white">1</button>
      </div>
    </div>
  </div>

  <style>
    .inv-status-btn { background: #F1F5F9; color: #64748B; }
    .inv-status-btn:hover { background: #E2E8F0; }
    .inv-status-btn.active { background: #1E293B; color: white; }
  </style>

  <script>
    let currentStatus = 'all';
    let currentSort = { field: 'date', dir: 'desc' };
    let allInvoices = [];
    const fmt = (v) => new Intl.NumberFormat('en-EU', { style:'currency', currency:'EUR', minimumFractionDigits:0, maximumFractionDigits:0 }).format(v);

    const statusStyles = {
      paid: 'bg-success-light text-success-dark',
      approved: 'bg-blue-50 text-blue-700',
      pending: 'bg-warning-light text-warning-dark',
      overdue: 'bg-danger-light text-danger-dark',
      draft: 'bg-gray-100 text-gray-600',
      disputed: 'bg-orange-50 text-orange-700'
    };

    async function loadInvoices() {
      const res = await fetch('/api/invoices');
      const data = await res.json();
      allInvoices = data.invoices;
      updateSummary(allInvoices);
      renderInvoices(allInvoices);
    }

    function updateSummary(invoices) {
      document.getElementById('inv-total-count').textContent = invoices.length;
      const pending = invoices.filter(i => i.status === 'pending').reduce((s,i) => s+i.amount, 0);
      const paid = invoices.filter(i => i.status === 'paid').reduce((s,i) => s+i.amount, 0);
      const overdue = invoices.filter(i => i.status === 'overdue').reduce((s,i) => s+i.amount, 0);
      document.getElementById('inv-pending-amt').textContent = fmt(pending);
      document.getElementById('inv-paid-amt').textContent = fmt(paid);
      document.getElementById('inv-overdue-amt').textContent = fmt(overdue);
    }

    function renderInvoices(invoices) {
      const tbody = document.getElementById('invoice-table-body');
      document.getElementById('inv-showing').textContent = 'Showing ' + invoices.length + ' invoices';
      
      if (invoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center py-12 text-content-muted"><svg class="w-12 h-12 mx-auto mb-3 text-surface-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg><p class="text-sm font-medium">No invoices found</p><p class="text-xs mt-1">Try adjusting your filters</p></td></tr>';
        return;
      }

      tbody.innerHTML = invoices.map((inv, i) => \`
        <tr class="hover:bg-surface-primary/50 transition-colors animate-fadeIn cursor-pointer" style="animation-delay:\${i*0.02}s" onclick="window.location='/invoices/\${inv.id}'">
          <td class="px-5 py-3.5" onclick="event.stopPropagation()">
            <input type="checkbox" class="inv-checkbox rounded border-surface-tertiary" data-id="\${inv.id}">
          </td>
          <td class="px-5 py-3.5">
            <span class="text-sm font-mono font-medium text-brand-red">\${inv.number}</span>
          </td>
          <td class="px-5 py-3.5">
            <div class="text-sm font-medium text-content-primary">\${inv.vendor}</div>
            <div class="text-xs text-content-muted truncate max-w-[200px]">\${inv.description}</div>
          </td>
          <td class="px-5 py-3.5 hidden md:table-cell">
            <span class="text-xs text-content-tertiary bg-surface-primary px-2 py-1 rounded">\${inv.category}</span>
          </td>
          <td class="px-5 py-3.5 hidden sm:table-cell">
            <span class="text-sm text-content-secondary">\${new Date(inv.date).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'})}</span>
          </td>
          <td class="px-5 py-3.5 hidden lg:table-cell">
            <span class="text-sm text-content-secondary \${inv.status==='overdue' ? 'text-danger font-medium' : ''}">\${new Date(inv.dueDate).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'})}</span>
          </td>
          <td class="px-5 py-3.5 text-right">
            <span class="text-sm font-semibold font-mono text-content-primary">\${fmt(inv.amount)}</span>
          </td>
          <td class="px-5 py-3.5 text-center">
            <span class="status-badge \${statusStyles[inv.status] || 'bg-gray-100 text-gray-600'}">\${inv.status}</span>
          </td>
          <td class="px-5 py-3.5 text-right" onclick="event.stopPropagation()">
            <div class="flex items-center justify-end gap-1">
              <a href="/invoices/\${inv.id}" class="p-1.5 rounded-lg hover:bg-surface-secondary transition-colors" title="View details">
                <svg class="w-4 h-4 text-content-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
              </a>
              <button class="p-1.5 rounded-lg hover:bg-surface-secondary transition-colors" title="Download">
                <svg class="w-4 h-4 text-content-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              </button>
            </div>
          </td>
        </tr>
      \`).join('');
    }

    function setStatusFilter(status) {
      currentStatus = status;
      document.querySelectorAll('.inv-status-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.status === status);
      });
      filterInvoices();
    }

    function filterInvoices() {
      const search = document.getElementById('inv-search').value.toLowerCase();
      let filtered = [...allInvoices];
      if (currentStatus !== 'all') filtered = filtered.filter(i => i.status === currentStatus);
      if (search) filtered = filtered.filter(i =>
        i.number.toLowerCase().includes(search) ||
        i.vendor.toLowerCase().includes(search) ||
        i.description.toLowerCase().includes(search)
      );
      renderInvoices(filtered);
    }

    function sortInvoices(field) {
      if (currentSort.field === field) {
        currentSort.dir = currentSort.dir === 'asc' ? 'desc' : 'asc';
      } else {
        currentSort = { field, dir: 'asc' };
      }
      allInvoices.sort((a,b) => {
        let va = a[field], vb = b[field];
        if (field === 'amount') { va = Number(va); vb = Number(vb); }
        if (va < vb) return currentSort.dir === 'asc' ? -1 : 1;
        if (va > vb) return currentSort.dir === 'asc' ? 1 : -1;
        return 0;
      });
      filterInvoices();
    }

    function toggleAllInvoices(el) {
      document.querySelectorAll('.inv-checkbox').forEach(cb => cb.checked = el.checked);
    }

    function exportInvoices() {
      alert('Export functionality - In production, this would generate a CSV/Excel file.');
    }

    loadInvoices();
    // Check URL params for status filter
    const params = new URLSearchParams(window.location.search);
    if (params.get('status')) setStatusFilter(params.get('status'));
  </script>
`) + closeLayout
