import { dashboardLayout, closeLayout } from './layout'

export const dashboardPage = () => dashboardLayout('Dashboard', 'dashboard', `
  <!-- Metrics Cards -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
    <!-- Outstanding Balance -->
    <div class="bg-white rounded-xl p-5 shadow-card hover:shadow-card-hover transition-shadow duration-200 border border-surface-tertiary/50 animate-fadeIn">
      <div class="flex items-center justify-between mb-3">
        <div class="w-10 h-10 rounded-lg bg-navy-50 flex items-center justify-center">
          <svg class="w-5 h-5 text-navy-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <span id="balance-trend" class="text-xs font-semibold px-2 py-0.5 rounded-full"></span>
      </div>
      <div class="text-2xl font-bold text-content-primary font-mono" id="outstanding-balance">—</div>
      <div class="text-xs text-content-tertiary mt-1">Outstanding Balance</div>
    </div>

    <!-- Pending Approval -->
    <div class="bg-white rounded-xl p-5 shadow-card hover:shadow-card-hover transition-shadow duration-200 border border-surface-tertiary/50 animate-fadeIn" style="animation-delay:0.05s">
      <div class="flex items-center justify-between mb-3">
        <div class="w-10 h-10 rounded-lg bg-warning-light flex items-center justify-center">
          <svg class="w-5 h-5 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <a href="/invoices?status=pending" class="text-xs text-brand-red font-medium hover:text-brand-red-dark">View all →</a>
      </div>
      <div class="flex items-baseline gap-2">
        <div class="text-2xl font-bold text-content-primary font-mono" id="pending-count">—</div>
        <span id="urgent-badge" class="text-xs font-semibold text-warning bg-warning-light px-2 py-0.5 rounded-full hidden"></span>
      </div>
      <div class="text-xs text-content-tertiary mt-1">Pending Approval</div>
    </div>

    <!-- Recent Payments -->
    <div class="bg-white rounded-xl p-5 shadow-card hover:shadow-card-hover transition-shadow duration-200 border border-surface-tertiary/50 animate-fadeIn" style="animation-delay:0.1s">
      <div class="flex items-center justify-between mb-3">
        <div class="w-10 h-10 rounded-lg bg-success-light flex items-center justify-center">
          <svg class="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
      </div>
      <div class="text-2xl font-bold text-content-primary font-mono" id="recent-payments">—</div>
      <div class="text-xs text-content-tertiary mt-1">Payments (30 days) · <span id="payment-count" class="font-medium">0</span> transactions</div>
    </div>

    <!-- Next Payment Due -->
    <div class="bg-white rounded-xl p-5 shadow-card hover:shadow-card-hover transition-shadow duration-200 border border-surface-tertiary/50 animate-fadeIn" style="animation-delay:0.15s">
      <div class="flex items-center justify-between mb-3">
        <div class="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
          <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
        </div>
      </div>
      <div class="text-2xl font-bold text-content-primary font-mono" id="next-payment-amount">—</div>
      <div class="text-xs text-content-tertiary mt-1"><span id="next-payment-date">—</span> · <span id="next-payment-vendor">—</span></div>
    </div>

    <!-- Cash Flow -->
    <div class="bg-white rounded-xl p-5 shadow-card hover:shadow-card-hover transition-shadow duration-200 border border-surface-tertiary/50 animate-fadeIn" style="animation-delay:0.2s">
      <div class="flex items-center justify-between mb-3">
        <div class="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
          <svg class="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
        </div>
        <span id="cashflow-status-badge" class="status-badge"></span>
      </div>
      <div class="text-xs text-content-tertiary mb-2">Net Cash Flow</div>
      <div class="flex items-center gap-3">
        <div class="flex-1">
          <div class="flex justify-between text-[10px] text-content-muted mb-1">
            <span>Outflow</span>
            <span>Inflow</span>
          </div>
          <div class="h-2 bg-surface-secondary rounded-full overflow-hidden">
            <div id="cashflow-bar" class="h-full bg-gradient-to-r from-success to-emerald-400 rounded-full transition-all duration-1000" style="width:0%"></div>
          </div>
        </div>
      </div>
      <div class="text-lg font-bold text-success font-mono mt-2" id="cashflow-net">—</div>
    </div>
  </div>

  <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
    <!-- Cash Flow Chart -->
    <div class="xl:col-span-2 bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden animate-fadeIn" style="animation-delay:0.25s">
      <div class="px-6 py-4 border-b border-surface-tertiary flex items-center justify-between">
        <div>
          <h3 class="font-semibold text-content-primary">Cash Flow Overview</h3>
          <p class="text-xs text-content-tertiary mt-0.5">Last 6 months trend</p>
        </div>
        <div class="flex items-center gap-4 text-xs">
          <div class="flex items-center gap-1.5"><span class="w-3 h-1.5 bg-success rounded-full"></span>Inflow</div>
          <div class="flex items-center gap-1.5"><span class="w-3 h-1.5 bg-brand-red rounded-full"></span>Outflow</div>
        </div>
      </div>
      <div class="p-6">
        <canvas id="cashflow-chart" height="220"></canvas>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden animate-fadeIn" style="animation-delay:0.3s">
      <div class="px-6 py-4 border-b border-surface-tertiary flex items-center justify-between">
        <h3 class="font-semibold text-content-primary">Recent Activity</h3>
        <button class="text-xs text-brand-red font-medium hover:text-brand-red-dark">View all</button>
      </div>
      <div id="activity-feed" class="divide-y divide-surface-tertiary/50 max-h-[420px] overflow-y-auto scrollbar-thin">
        <!-- Populated by JS -->
      </div>
    </div>
  </div>

  <!-- Quick Actions + Invoice Preview -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
    <!-- Quick Actions -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 p-6 animate-fadeIn" style="animation-delay:0.35s">
      <h3 class="font-semibold text-content-primary mb-4">Quick Actions</h3>
      <div class="grid grid-cols-2 gap-3">
        <a href="/invoices" class="flex items-center gap-3 p-3.5 rounded-xl bg-surface-primary hover:bg-surface-secondary border border-surface-tertiary/50 transition-all duration-200 group">
          <div class="w-10 h-10 rounded-lg bg-navy-700 flex items-center justify-center group-hover:scale-105 transition-transform">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          </div>
          <div>
            <div class="text-sm font-medium text-content-primary">Review Invoices</div>
            <div class="text-xs text-content-muted">12 pending</div>
          </div>
        </a>
        <a href="/documents" class="flex items-center gap-3 p-3.5 rounded-xl bg-surface-primary hover:bg-surface-secondary border border-surface-tertiary/50 transition-all duration-200 group">
          <div class="w-10 h-10 rounded-lg bg-brand-red flex items-center justify-center group-hover:scale-105 transition-transform">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
          </div>
          <div>
            <div class="text-sm font-medium text-content-primary">Upload Document</div>
            <div class="text-xs text-content-muted">AI-powered</div>
          </div>
        </a>
        <a href="/reports" class="flex items-center gap-3 p-3.5 rounded-xl bg-surface-primary hover:bg-surface-secondary border border-surface-tertiary/50 transition-all duration-200 group">
          <div class="w-10 h-10 rounded-lg bg-success flex items-center justify-center group-hover:scale-105 transition-transform">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
          </div>
          <div>
            <div class="text-sm font-medium text-content-primary">View Reports</div>
            <div class="text-xs text-content-muted">Financial insights</div>
          </div>
        </a>
        <div class="flex items-center gap-3 p-3.5 rounded-xl bg-surface-primary hover:bg-surface-secondary border border-surface-tertiary/50 transition-all duration-200 group cursor-pointer">
          <div class="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
          </div>
          <div>
            <div class="text-sm font-medium text-content-primary">Ask AI Agent</div>
            <div class="text-xs text-content-muted">Get assistance</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Invoices Preview -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden animate-fadeIn" style="animation-delay:0.4s">
      <div class="px-6 py-4 border-b border-surface-tertiary flex items-center justify-between">
        <h3 class="font-semibold text-content-primary">Latest Invoices</h3>
        <a href="/invoices" class="text-xs text-brand-red font-medium hover:text-brand-red-dark">See all →</a>
      </div>
      <div id="latest-invoices" class="divide-y divide-surface-tertiary/50">
        <!-- Populated by JS -->
      </div>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <script>
    const fmt = (v, cur='EUR') => new Intl.NumberFormat('en-EU', { style:'currency', currency:cur, minimumFractionDigits:0, maximumFractionDigits:0 }).format(v);

    async function loadDashboard() {
      try {
        const [metricsRes, activityRes, cashflowRes, invoicesRes] = await Promise.all([
          fetch('/api/dashboard/metrics'),
          fetch('/api/dashboard/activity'),
          fetch('/api/dashboard/cashflow'),
          fetch('/api/invoices')
        ]);
        const metrics = await metricsRes.json();
        const activity = await activityRes.json();
        const cashflow = await cashflowRes.json();
        const invoicesData = await invoicesRes.json();

        // Metrics
        document.getElementById('outstanding-balance').textContent = fmt(metrics.outstandingBalance.value);
        const trendEl = document.getElementById('balance-trend');
        const trend = metrics.outstandingBalance.trend;
        trendEl.textContent = (trend > 0 ? '+' : '') + trend + '%';
        trendEl.className = 'text-xs font-semibold px-2 py-0.5 rounded-full ' + (trend < 0 ? 'bg-success-light text-success-dark' : 'bg-danger-light text-danger-dark');

        document.getElementById('pending-count').textContent = metrics.pendingApproval.count;
        if (metrics.pendingApproval.urgent > 0) {
          const ub = document.getElementById('urgent-badge');
          ub.textContent = metrics.pendingApproval.urgent + ' urgent';
          ub.classList.remove('hidden');
        }

        document.getElementById('recent-payments').textContent = fmt(metrics.recentPayments.value);
        document.getElementById('payment-count').textContent = metrics.recentPayments.count;

        document.getElementById('next-payment-amount').textContent = fmt(metrics.nextPaymentDue.amount);
        document.getElementById('next-payment-date').textContent = new Date(metrics.nextPaymentDue.date).toLocaleDateString('en-GB', { day:'numeric', month:'short' });
        document.getElementById('next-payment-vendor').textContent = metrics.nextPaymentDue.vendor;

        const cfStatus = metrics.cashFlowStatus;
        const statusBadge = document.getElementById('cashflow-status-badge');
        statusBadge.textContent = cfStatus.status.charAt(0).toUpperCase() + cfStatus.status.slice(1);
        statusBadge.className = 'status-badge bg-success-light text-success-dark';
        const pct = Math.round((cfStatus.inflow / (cfStatus.inflow + cfStatus.outflow)) * 100);
        setTimeout(() => { document.getElementById('cashflow-bar').style.width = pct + '%'; }, 200);
        document.getElementById('cashflow-net').textContent = '+' + fmt(cfStatus.inflow - cfStatus.outflow);

        // Activity Feed
        const feed = document.getElementById('activity-feed');
        const typeIcons = {
          invoice_approved: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
          payment_received: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 10v1"/></svg>',
          document_uploaded: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>',
          invoice_created: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>',
          approval_pending: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
          report_generated: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>',
          payment_sent: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>',
          invoice_disputed: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg>',
          document_processed: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>',
          budget_alert: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>'
        };
        const typeColors = {
          invoice_approved: 'text-success bg-success-light',
          payment_received: 'text-success bg-success-light',
          document_uploaded: 'text-blue-600 bg-blue-50',
          invoice_created: 'text-navy-700 bg-navy-50',
          approval_pending: 'text-warning bg-warning-light',
          report_generated: 'text-purple-600 bg-purple-50',
          payment_sent: 'text-blue-600 bg-blue-50',
          invoice_disputed: 'text-danger bg-danger-light',
          document_processed: 'text-success bg-success-light',
          budget_alert: 'text-warning bg-warning-light'
        };

        feed.innerHTML = activity.map((a, i) => {
          const time = new Date(a.timestamp);
          const ago = getTimeAgo(time);
          return \`<div class="px-4 py-3 hover:bg-surface-primary/50 transition-colors animate-slideIn" style="animation-delay:\${i*0.03}s">
            <div class="flex items-start gap-3">
              <div class="w-8 h-8 rounded-full \${typeColors[a.type] || 'text-content-muted bg-surface-secondary'} flex items-center justify-center flex-shrink-0 mt-0.5">
                \${typeIcons[a.type] || ''}
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm text-content-secondary leading-snug">\${a.description}</p>
                <div class="flex items-center gap-2 mt-1">
                  <span class="text-[11px] text-content-muted">\${ago}</span>
                  <span class="text-[11px] text-content-muted">·</span>
                  <span class="text-[11px] font-medium \${a.avatar==='ai' ? 'text-purple-600' : 'text-content-muted'}">\${a.user}</span>
                </div>
              </div>
            </div>
          </div>\`;
        }).join('');

        // Latest Invoices
        const invoicesList = document.getElementById('latest-invoices');
        const statusStyles = {
          paid: 'bg-success-light text-success-dark',
          approved: 'bg-blue-50 text-blue-700',
          pending: 'bg-warning-light text-warning-dark',
          overdue: 'bg-danger-light text-danger-dark',
          draft: 'bg-gray-100 text-gray-600',
          disputed: 'bg-orange-50 text-orange-700'
        };
        invoicesList.innerHTML = invoicesData.invoices.slice(0,5).map(inv => \`
          <a href="/invoices/\${inv.id}" class="flex items-center justify-between px-6 py-3.5 hover:bg-surface-primary/50 transition-colors">
            <div class="flex items-center gap-3 min-w-0 flex-1">
              <div class="w-8 h-8 rounded-lg bg-surface-primary flex items-center justify-center flex-shrink-0">
                <svg class="w-4 h-4 text-content-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              </div>
              <div class="min-w-0">
                <div class="text-sm font-medium text-content-primary truncate">\${inv.vendor}</div>
                <div class="text-xs text-content-muted font-mono">\${inv.number}</div>
              </div>
            </div>
            <div class="flex items-center gap-3 flex-shrink-0">
              <span class="text-sm font-semibold text-content-primary font-mono">\${fmt(inv.amount)}</span>
              <span class="status-badge \${statusStyles[inv.status] || 'bg-gray-100 text-gray-600'}">\${inv.status}</span>
            </div>
          </a>
        \`).join('');

        // Cash Flow Chart
        renderCashflowChart(cashflow);

      } catch(e) {
        console.error('Dashboard load error:', e);
      }
    }

    function getTimeAgo(date) {
      const seconds = Math.floor((new Date() - date) / 1000);
      if (seconds < 60) return 'Just now';
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return minutes + 'm ago';
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return hours + 'h ago';
      const days = Math.floor(hours / 24);
      return days + 'd ago';
    }

    function renderCashflowChart(data) {
      const ctx = document.getElementById('cashflow-chart');
      if (!ctx) return;
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.months,
          datasets: [
            { label: 'Inflow', data: data.inflow, backgroundColor: 'rgba(5,150,105,0.8)', borderRadius: 6, barPercentage: 0.35, categoryPercentage: 0.7 },
            { label: 'Outflow', data: data.outflow, backgroundColor: 'rgba(220,38,38,0.7)', borderRadius: 6, barPercentage: 0.35, categoryPercentage: 0.7 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1E293B',
              titleFont: { family: 'Inter', size: 12 },
              bodyFont: { family: 'JetBrains Mono', size: 12 },
              padding: 10,
              cornerRadius: 8,
              callbacks: { label: (ctx) => ctx.dataset.label + ': ' + fmt(ctx.raw) }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: { family:'Inter', size:11 }, color:'#94A3B8' } },
            y: { grid: { color:'#F1F5F9' }, ticks: { font: { family:'JetBrains Mono', size:10 }, color:'#94A3B8', callback: v => (v/1000)+'k' }, border: { display:false } }
          }
        }
      });
    }

    loadDashboard();
  </script>
`) + closeLayout
