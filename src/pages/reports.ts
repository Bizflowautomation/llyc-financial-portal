import { dashboardLayout, closeLayout } from './layout'

export const reportsPage = () => dashboardLayout('Financial Reports', 'reports', `
  <!-- Header -->
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
    <div>
      <p class="text-sm text-content-tertiary mt-1">Financial insights and analytics powered by AI</p>
    </div>
    <div class="flex items-center gap-2">
      <select class="px-3 py-2 border border-surface-tertiary rounded-lg text-sm bg-white text-content-secondary focus:ring-2 focus:ring-navy-100">
        <option>Last 7 months</option>
        <option>Last 12 months</option>
        <option>YTD 2026</option>
        <option>FY 2025</option>
      </select>
      <button class="px-4 py-2 bg-navy-700 hover:bg-navy-800 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
        Export Report
      </button>
    </div>
  </div>

  <!-- Summary Cards -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
    <div class="bg-white rounded-xl p-5 shadow-card border border-surface-tertiary/50 animate-fadeIn">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs text-content-muted uppercase tracking-wider font-semibold">Total Revenue</span>
        <span id="rev-change" class="text-xs font-semibold px-2 py-0.5 rounded-full bg-success-light text-success-dark"></span>
      </div>
      <div class="text-2xl font-bold text-content-primary font-mono" id="total-revenue">—</div>
    </div>
    <div class="bg-white rounded-xl p-5 shadow-card border border-surface-tertiary/50 animate-fadeIn" style="animation-delay:0.05s">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs text-content-muted uppercase tracking-wider font-semibold">Total Expenses</span>
        <span id="exp-change" class="text-xs font-semibold px-2 py-0.5 rounded-full"></span>
      </div>
      <div class="text-2xl font-bold text-content-primary font-mono" id="total-expenses">—</div>
    </div>
    <div class="bg-white rounded-xl p-5 shadow-card border border-surface-tertiary/50 animate-fadeIn" style="animation-delay:0.1s">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs text-content-muted uppercase tracking-wider font-semibold">Net Income</span>
        <span id="net-change" class="text-xs font-semibold px-2 py-0.5 rounded-full bg-success-light text-success-dark"></span>
      </div>
      <div class="text-2xl font-bold text-success font-mono" id="net-income">—</div>
    </div>
    <div class="bg-white rounded-xl p-5 shadow-card border border-surface-tertiary/50 animate-fadeIn" style="animation-delay:0.15s">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs text-content-muted uppercase tracking-wider font-semibold">Profit Margin</span>
        <span id="margin-change" class="text-xs font-semibold px-2 py-0.5 rounded-full bg-success-light text-success-dark"></span>
      </div>
      <div class="text-2xl font-bold text-content-primary font-mono" id="profit-margin">—</div>
    </div>
  </div>

  <!-- Charts Row 1 -->
  <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
    <!-- Cash Flow Trend -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden animate-fadeIn" style="animation-delay:0.2s">
      <div class="px-6 py-4 border-b border-surface-tertiary flex items-center justify-between">
        <div>
          <h3 class="font-semibold text-content-primary">Cash Flow Trends</h3>
          <p class="text-xs text-content-tertiary mt-0.5">Inflow vs Outflow over time</p>
        </div>
        <div class="flex items-center gap-3 text-xs">
          <div class="flex items-center gap-1.5"><span class="w-3 h-1.5 bg-success rounded-full"></span>Inflow</div>
          <div class="flex items-center gap-1.5"><span class="w-3 h-1.5 bg-brand-red rounded-full"></span>Outflow</div>
          <div class="flex items-center gap-1.5"><span class="w-3 h-1.5 bg-navy-700 rounded-full"></span>Net</div>
        </div>
      </div>
      <div class="p-6">
        <canvas id="cashflow-trend" height="260"></canvas>
      </div>
    </div>

    <!-- Expense Categories -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden animate-fadeIn" style="animation-delay:0.25s">
      <div class="px-6 py-4 border-b border-surface-tertiary">
        <h3 class="font-semibold text-content-primary">Expense Breakdown</h3>
        <p class="text-xs text-content-tertiary mt-0.5">By category</p>
      </div>
      <div class="p-6 flex flex-col md:flex-row items-center gap-6">
        <div class="w-56 h-56 flex-shrink-0">
          <canvas id="expense-donut"></canvas>
        </div>
        <div id="expense-legend" class="flex-1 space-y-2 w-full"></div>
      </div>
    </div>
  </div>

  <!-- Charts Row 2 -->
  <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
    <!-- Revenue by Client -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden animate-fadeIn" style="animation-delay:0.3s">
      <div class="px-6 py-4 border-b border-surface-tertiary">
        <h3 class="font-semibold text-content-primary">Revenue by Client</h3>
        <p class="text-xs text-content-tertiary mt-0.5">Top client contribution over time</p>
      </div>
      <div class="p-6">
        <canvas id="revenue-chart" height="260"></canvas>
      </div>
    </div>

    <!-- Budget vs Actual -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden animate-fadeIn" style="animation-delay:0.35s">
      <div class="px-6 py-4 border-b border-surface-tertiary">
        <h3 class="font-semibold text-content-primary">Budget vs Actual</h3>
        <p class="text-xs text-content-tertiary mt-0.5">Departmental spending comparison</p>
      </div>
      <div class="p-6">
        <canvas id="budget-chart" height="260"></canvas>
      </div>
    </div>
  </div>

  <!-- Pre-built Reports -->
  <div class="animate-fadeIn" style="animation-delay:0.4s">
    <h3 class="font-semibold text-content-primary mb-4">Pre-built Reports</h3>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 p-5 hover:shadow-card-hover transition-all duration-200 cursor-pointer group">
        <div class="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
          <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
        </div>
        <h4 class="text-sm font-semibold text-content-primary mb-1">Profit & Loss</h4>
        <p class="text-xs text-content-muted mb-3">Revenue, expenses, and net income summary</p>
        <div class="flex items-center gap-2">
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">PDF</span>
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">Excel</span>
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">CSV</span>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 p-5 hover:shadow-card-hover transition-all duration-200 cursor-pointer group">
        <div class="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
          <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
        </div>
        <h4 class="text-sm font-semibold text-content-primary mb-1">Cash Flow Statement</h4>
        <p class="text-xs text-content-muted mb-3">Operating, investing, and financing activities</p>
        <div class="flex items-center gap-2">
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">PDF</span>
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">Excel</span>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 p-5 hover:shadow-card-hover transition-all duration-200 cursor-pointer group">
        <div class="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
          <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <h4 class="text-sm font-semibold text-content-primary mb-1">AR Aging Report</h4>
        <p class="text-xs text-content-muted mb-3">Accounts receivable aging analysis</p>
        <div class="flex items-center gap-2">
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">PDF</span>
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">Excel</span>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 p-5 hover:shadow-card-hover transition-all duration-200 cursor-pointer group">
        <div class="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
          <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>
        </div>
        <h4 class="text-sm font-semibold text-content-primary mb-1">AP Aging Report</h4>
        <p class="text-xs text-content-muted mb-3">Accounts payable aging breakdown</p>
        <div class="flex items-center gap-2">
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">PDF</span>
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">Excel</span>
          <span class="text-[10px] bg-surface-primary text-content-muted px-2 py-0.5 rounded">CSV</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Scheduled Reports -->
  <div class="mt-6 bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden animate-fadeIn" style="animation-delay:0.45s">
    <div class="px-6 py-4 border-b border-surface-tertiary flex items-center justify-between">
      <div>
        <h3 class="font-semibold text-content-primary">Scheduled Reports</h3>
        <p class="text-xs text-content-tertiary mt-0.5">Automated report delivery</p>
      </div>
      <button class="px-3 py-1.5 bg-navy-700 text-white rounded-lg text-xs font-medium hover:bg-navy-800 transition-colors">+ Add Schedule</button>
    </div>
    <div class="divide-y divide-surface-tertiary/50">
      <div class="px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
          </div>
          <div>
            <div class="text-sm font-medium text-content-primary">Monthly P&L Statement</div>
            <div class="text-xs text-content-muted">Every 1st of month • PDF • maria.garcia@llyc.net</div>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-xs bg-success-light text-success-dark px-2 py-0.5 rounded-full font-medium">Active</span>
          <button class="text-xs text-content-muted hover:text-content-primary">Edit</button>
        </div>
      </div>
      <div class="px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
          </div>
          <div>
            <div class="text-sm font-medium text-content-primary">Weekly Cash Flow Summary</div>
            <div class="text-xs text-content-muted">Every Monday • Excel • finance-team@llyc.net</div>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-xs bg-success-light text-success-dark px-2 py-0.5 rounded-full font-medium">Active</span>
          <button class="text-xs text-content-muted hover:text-content-primary">Edit</button>
        </div>
      </div>
      <div class="px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
          </div>
          <div>
            <div class="text-sm font-medium text-content-primary">AR Aging Report</div>
            <div class="text-xs text-content-muted">Every 15th • PDF + Excel • cfo@llyc.net</div>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-xs bg-warning-light text-warning-dark px-2 py-0.5 rounded-full font-medium">Paused</span>
          <button class="text-xs text-content-muted hover:text-content-primary">Edit</button>
        </div>
      </div>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <script>
    const fmt = (v) => new Intl.NumberFormat('en-EU', { style:'currency', currency:'EUR', minimumFractionDigits:0, maximumFractionDigits:0 }).format(v);

    async function loadReports() {
      const [summaryRes, cfRes, expRes, revRes, budRes] = await Promise.all([
        fetch('/api/reports/summary'),
        fetch('/api/reports/cashflow-chart'),
        fetch('/api/reports/expenses-chart'),
        fetch('/api/reports/revenue-chart'),
        fetch('/api/reports/budget-chart')
      ]);

      const summary = await summaryRes.json();
      const cf = await cfRes.json();
      const exp = await expRes.json();
      const rev = await revRes.json();
      const bud = await budRes.json();

      // Summary cards
      document.getElementById('total-revenue').textContent = fmt(summary.totalRevenue.value);
      document.getElementById('rev-change').textContent = '+' + summary.totalRevenue.change + '%';
      document.getElementById('total-expenses').textContent = fmt(summary.totalExpenses.value);
      const expEl = document.getElementById('exp-change');
      expEl.textContent = '+' + summary.totalExpenses.change + '%';
      expEl.className = 'text-xs font-semibold px-2 py-0.5 rounded-full bg-danger-light text-danger-dark';
      document.getElementById('net-income').textContent = fmt(summary.netIncome.value);
      document.getElementById('net-change').textContent = '+' + summary.netIncome.change + '%';
      document.getElementById('profit-margin').textContent = summary.profitMargin.value + '%';
      document.getElementById('margin-change').textContent = '+' + summary.profitMargin.change + 'pp';

      // Cash Flow Trend Chart
      new Chart(document.getElementById('cashflow-trend'), {
        type: 'line',
        data: {
          labels: cf.labels,
          datasets: [
            { label:'Inflow', data:cf.inflow, borderColor:'#059669', backgroundColor:'rgba(5,150,105,0.08)', fill:true, tension:0.4, borderWidth:2.5, pointRadius:3, pointBackgroundColor:'#059669' },
            { label:'Outflow', data:cf.outflow, borderColor:'#DC2626', backgroundColor:'rgba(220,38,38,0.05)', fill:true, tension:0.4, borderWidth:2.5, pointRadius:3, pointBackgroundColor:'#DC2626' },
            { label:'Net', data:cf.net, borderColor:'#1E293B', backgroundColor:'transparent', borderDash:[6,4], tension:0.4, borderWidth:2, pointRadius:2, pointBackgroundColor:'#1E293B' }
          ]
        },
        options: {
          responsive:true, maintainAspectRatio:false,
          plugins: { legend:{display:false}, tooltip:{ backgroundColor:'#1E293B', titleFont:{family:'Inter',size:12}, bodyFont:{family:'JetBrains Mono',size:11}, padding:10, cornerRadius:8, callbacks:{label:ctx=>ctx.dataset.label+': '+fmt(ctx.raw)} } },
          scales: { x:{grid:{display:false},ticks:{font:{family:'Inter',size:11},color:'#94A3B8'}}, y:{grid:{color:'#F1F5F9'},ticks:{font:{family:'JetBrains Mono',size:10},color:'#94A3B8',callback:v=>(v/1000)+'k'},border:{display:false}} }
        }
      });

      // Expense Donut Chart
      const total = exp.categories.reduce((s,c) => s+c.value, 0);
      new Chart(document.getElementById('expense-donut'), {
        type: 'doughnut',
        data: {
          labels: exp.categories.map(c => c.name),
          datasets: [{ data: exp.categories.map(c => c.value), backgroundColor: exp.categories.map(c => c.color), borderWidth:2, borderColor:'#fff', hoverOffset:8 }]
        },
        options: {
          responsive:true, maintainAspectRatio:true, cutout:'65%',
          plugins: { legend:{display:false}, tooltip:{ backgroundColor:'#1E293B', titleFont:{family:'Inter',size:12}, bodyFont:{family:'JetBrains Mono',size:11}, padding:10, cornerRadius:8, callbacks:{label:ctx=>ctx.label+': '+fmt(ctx.raw)+' ('+((ctx.raw/total)*100).toFixed(1)+'%)'} } }
        }
      });

      // Expense Legend
      document.getElementById('expense-legend').innerHTML = exp.categories.map(c => \`
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-sm flex-shrink-0" style="background:\${c.color}"></span>
            <span class="text-xs text-content-secondary">\${c.name}</span>
          </div>
          <div class="text-xs font-mono font-medium text-content-primary">\${fmt(c.value)}</div>
        </div>
      \`).join('');

      // Revenue by Client Chart
      const revColors = ['#1E293B', '#DC2626', '#059669', '#94A3B8'];
      new Chart(document.getElementById('revenue-chart'), {
        type: 'bar',
        data: {
          labels: rev.labels,
          datasets: rev.clients.map((cl, i) => ({
            label: cl.name, data: cl.data, backgroundColor: revColors[i] + (i===3?'99':'CC'),
            borderRadius: 4, barPercentage: 0.7, categoryPercentage: 0.8
          }))
        },
        options: {
          responsive:true, maintainAspectRatio:false,
          plugins: { legend:{position:'bottom',labels:{boxWidth:12,padding:16,font:{family:'Inter',size:11},color:'#64748B'}}, tooltip:{backgroundColor:'#1E293B',titleFont:{family:'Inter',size:12},bodyFont:{family:'JetBrains Mono',size:11},padding:10,cornerRadius:8,callbacks:{label:ctx=>ctx.dataset.label+': '+fmt(ctx.raw)}} },
          scales: { x:{stacked:true,grid:{display:false},ticks:{font:{family:'Inter',size:11},color:'#94A3B8'}}, y:{stacked:true,grid:{color:'#F1F5F9'},ticks:{font:{family:'JetBrains Mono',size:10},color:'#94A3B8',callback:v=>(v/1000)+'k'},border:{display:false}} }
        }
      });

      // Budget vs Actual Chart
      new Chart(document.getElementById('budget-chart'), {
        type: 'bar',
        data: {
          labels: bud.categories,
          datasets: [
            { label:'Budget', data:bud.budget, backgroundColor:'rgba(30,41,59,0.15)', borderColor:'#1E293B', borderWidth:1.5, borderRadius:4, barPercentage:0.6 },
            { label:'Actual', data:bud.actual, backgroundColor:'rgba(220,38,38,0.75)', borderRadius:4, barPercentage:0.6 }
          ]
        },
        options: {
          responsive:true, maintainAspectRatio:false, indexAxis:'y',
          plugins: { legend:{position:'bottom',labels:{boxWidth:12,padding:16,font:{family:'Inter',size:11},color:'#64748B'}}, tooltip:{backgroundColor:'#1E293B',titleFont:{family:'Inter',size:12},bodyFont:{family:'JetBrains Mono',size:11},padding:10,cornerRadius:8,callbacks:{label:ctx=>ctx.dataset.label+': '+fmt(ctx.raw)}} },
          scales: { x:{grid:{color:'#F1F5F9'},ticks:{font:{family:'JetBrains Mono',size:10},color:'#94A3B8',callback:v=>(v/1000)+'k'},border:{display:false}}, y:{grid:{display:false},ticks:{font:{family:'Inter',size:11},color:'#334155'}} }
        }
      });
    }

    loadReports();
  </script>
`) + closeLayout
