import { dashboardLayout, closeLayout } from './layout'

export const invoiceDetailPage = () => dashboardLayout('Invoice Detail', 'invoices', `
  <!-- Back Button -->
  <div class="mb-6 animate-fadeIn">
    <a href="/invoices" class="inline-flex items-center gap-2 text-sm text-content-tertiary hover:text-content-primary transition-colors">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
      Back to Invoices
    </a>
  </div>

  <div id="invoice-detail-content">
    <!-- Loading Skeleton -->
    <div id="invoice-loading" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-4">
        <div class="bg-white rounded-xl p-6 shadow-card border border-surface-tertiary/50">
          <div class="skeleton h-8 w-48 rounded mb-4"></div>
          <div class="skeleton h-4 w-full rounded mb-2"></div>
          <div class="skeleton h-4 w-3/4 rounded mb-6"></div>
          <div class="skeleton h-32 w-full rounded"></div>
        </div>
      </div>
      <div class="space-y-4">
        <div class="bg-white rounded-xl p-6 shadow-card border border-surface-tertiary/50">
          <div class="skeleton h-6 w-32 rounded mb-4"></div>
          <div class="skeleton h-4 w-full rounded mb-2"></div>
          <div class="skeleton h-4 w-full rounded mb-2"></div>
          <div class="skeleton h-4 w-2/3 rounded"></div>
        </div>
      </div>
    </div>
  </div>

  <script>
    const fmt = (v) => new Intl.NumberFormat('en-EU', { style:'currency', currency:'EUR', minimumFractionDigits:2 }).format(v);
    const statusStyles = {
      paid: 'bg-success-light text-success-dark',
      approved: 'bg-blue-50 text-blue-700',
      pending: 'bg-warning-light text-warning-dark',
      overdue: 'bg-danger-light text-danger-dark',
      draft: 'bg-gray-100 text-gray-600',
      disputed: 'bg-orange-50 text-orange-700'
    };

    async function loadInvoiceDetail() {
      const pathParts = window.location.pathname.split('/');
      const invoiceId = pathParts[pathParts.length - 1];

      try {
        const res = await fetch('/api/invoices/' + invoiceId);
        if (!res.ok) { window.location = '/invoices'; return; }
        const inv = await res.json();

        document.getElementById('invoice-loading').style.display = 'none';

        const approvalSteps = (inv.approvalHistory || []).map((step, i) => {
          const iconMap = {
            completed: '<svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>',
            current: '<div class="w-2.5 h-2.5 bg-white rounded-full"></div>',
            pending: '<div class="w-2.5 h-2.5 bg-gray-300 rounded-full"></div>'
          };
          const bgMap = { completed: 'bg-success', current: 'bg-navy-700 ring-4 ring-navy-100', pending: 'bg-gray-200' };
          const textMap = { completed: 'text-success-dark', current: 'text-navy-700 font-semibold', pending: 'text-content-muted' };
          
          return \`<div class="flex items-start gap-3 \${i > 0 ? 'mt-4' : ''}">
            <div class="flex flex-col items-center">
              <div class="w-8 h-8 rounded-full \${bgMap[step.status]} flex items-center justify-center flex-shrink-0">
                \${iconMap[step.status]}
              </div>
              \${i < (inv.approvalHistory || []).length - 1 ? '<div class="w-0.5 h-8 ' + (step.status==='completed' ? 'bg-success' : 'bg-gray-200') + ' mt-1"></div>' : ''}
            </div>
            <div class="pt-1">
              <div class="text-sm \${textMap[step.status]}">\${step.step}</div>
              <div class="text-xs text-content-muted mt-0.5">\${step.agent}\${step.date ? ' · ' + new Date(step.date).toLocaleDateString('en-GB', {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) : ''}</div>
            </div>
          </div>\`;
        }).join('');

        const lineItemsHtml = (inv.lineItems || []).map(item => \`
          <tr class="border-b border-surface-tertiary/50">
            <td class="px-4 py-3 text-sm text-content-secondary">\${item.description}</td>
            <td class="px-4 py-3 text-sm text-content-secondary text-center font-mono">\${item.quantity}</td>
            <td class="px-4 py-3 text-sm text-content-secondary text-right font-mono">\${fmt(item.unitPrice)}</td>
            <td class="px-4 py-3 text-sm font-semibold text-content-primary text-right font-mono">\${fmt(item.total)}</td>
          </tr>
        \`).join('');

        const commentsHtml = (inv.comments || []).map(cmt => \`
          <div class="flex gap-3 mb-4">
            <div class="w-8 h-8 rounded-full \${cmt.type==='ai' ? 'bg-purple-100 text-purple-600' : 'bg-navy-50 text-navy-700'} flex items-center justify-center flex-shrink-0 text-xs font-bold">
              \${cmt.type==='ai' ? 'AI' : cmt.user.split(' ').map(w=>w[0]).join('')}
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <span class="text-sm font-medium text-content-primary">\${cmt.user}</span>
                \${cmt.type==='ai' ? '<span class="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded font-medium">AI</span>' : ''}
                <span class="text-xs text-content-muted">\${new Date(cmt.timestamp).toLocaleDateString('en-GB', {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span>
              </div>
              <p class="text-sm text-content-secondary mt-1 leading-relaxed">\${cmt.text}</p>
            </div>
          </div>
        \`).join('');

        const detailHtml = \`
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            <!-- Main Content -->
            <div class="lg:col-span-2 space-y-6">
              <!-- Invoice Header -->
              <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden">
                <div class="px-6 py-5 border-b border-surface-tertiary flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div class="flex items-center gap-3">
                      <h2 class="text-xl font-bold text-content-primary font-mono">\${inv.number}</h2>
                      <span class="status-badge \${statusStyles[inv.status]}">\${inv.status}</span>
                    </div>
                    <p class="text-sm text-content-tertiary mt-1">\${inv.description}</p>
                  </div>
                  <div class="flex items-center gap-2 flex-shrink-0">
                    \${inv.status === 'pending' ? \`
                      <button onclick="approveInvoice('\${inv.id}')" class="px-4 py-2 bg-success hover:bg-success-dark text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                        Approve
                      </button>
                      <button onclick="rejectInvoice('\${inv.id}')" class="px-4 py-2 border border-danger text-danger hover:bg-danger-light rounded-lg text-sm font-medium transition-colors">
                        Reject
                      </button>
                    \` : ''}
                    <button class="px-3 py-2 border border-surface-tertiary rounded-lg text-sm text-content-secondary hover:bg-surface-primary transition-colors">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                    </button>
                  </div>
                </div>

                <!-- Invoice Info Grid -->
                <div class="px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 bg-surface-primary/30">
                  <div>
                    <div class="text-xs text-content-muted uppercase tracking-wider">Vendor</div>
                    <div class="text-sm font-medium text-content-primary mt-1">\${inv.vendor}</div>
                  </div>
                  <div>
                    <div class="text-xs text-content-muted uppercase tracking-wider">Invoice Date</div>
                    <div class="text-sm font-medium text-content-primary mt-1">\${new Date(inv.date).toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric'})}</div>
                  </div>
                  <div>
                    <div class="text-xs text-content-muted uppercase tracking-wider">Due Date</div>
                    <div class="text-sm font-medium \${inv.status==='overdue'?'text-danger':'text-content-primary'} mt-1">\${new Date(inv.dueDate).toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric'})}</div>
                  </div>
                  <div>
                    <div class="text-xs text-content-muted uppercase tracking-wider">Total Amount</div>
                    <div class="text-lg font-bold text-content-primary mt-0.5 font-mono">\${fmt(inv.amount)}</div>
                  </div>
                </div>
              </div>

              <!-- Line Items -->
              \${(inv.lineItems && inv.lineItems.length > 0) ? \`
              <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden">
                <div class="px-6 py-4 border-b border-surface-tertiary">
                  <h3 class="font-semibold text-content-primary">Line Items</h3>
                </div>
                <div class="overflow-x-auto">
                  <table class="w-full">
                    <thead>
                      <tr class="bg-surface-primary/50 border-b border-surface-tertiary">
                        <th class="text-left px-4 py-2.5 text-xs font-semibold text-content-tertiary uppercase">Description</th>
                        <th class="text-center px-4 py-2.5 text-xs font-semibold text-content-tertiary uppercase">Qty</th>
                        <th class="text-right px-4 py-2.5 text-xs font-semibold text-content-tertiary uppercase">Unit Price</th>
                        <th class="text-right px-4 py-2.5 text-xs font-semibold text-content-tertiary uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody>\${lineItemsHtml}</tbody>
                    <tfoot>
                      <tr class="bg-surface-primary/30">
                        <td colspan="3" class="px-4 py-3 text-sm font-semibold text-content-primary text-right">Total</td>
                        <td class="px-4 py-3 text-base font-bold text-content-primary text-right font-mono">\${fmt(inv.amount)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
              \` : ''}

              <!-- Document Preview Placeholder -->
              <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden">
                <div class="px-6 py-4 border-b border-surface-tertiary flex items-center justify-between">
                  <h3 class="font-semibold text-content-primary">Document Preview</h3>
                  <button class="text-xs text-brand-red font-medium hover:text-brand-red-dark">Open full document</button>
                </div>
                <div class="p-8 flex items-center justify-center bg-surface-primary/30">
                  <div class="text-center">
                    <div class="w-20 h-24 bg-white rounded-lg shadow-card border border-surface-tertiary mx-auto flex items-center justify-center mb-3">
                      <svg class="w-10 h-10 text-danger/60" fill="currentColor" viewBox="0 0 24 24"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>
                    </div>
                    <p class="text-sm font-medium text-content-primary">\${inv.number}.pdf</p>
                    <p class="text-xs text-content-muted mt-1">PDF document preview</p>
                    <button class="mt-3 px-4 py-2 bg-navy-700 text-white rounded-lg text-xs font-medium hover:bg-navy-800 transition-colors">
                      <svg class="w-3.5 h-3.5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                      Download PDF
                    </button>
                  </div>
                </div>
              </div>

              <!-- Comments -->
              <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden">
                <div class="px-6 py-4 border-b border-surface-tertiary">
                  <h3 class="font-semibold text-content-primary">Comments & Notes</h3>
                </div>
                <div class="p-6">
                  \${commentsHtml || '<p class="text-sm text-content-muted">No comments yet.</p>'}
                  <!-- Add Comment -->
                  <div class="mt-4 pt-4 border-t border-surface-tertiary">
                    <div class="flex gap-3">
                      <div class="w-8 h-8 rounded-full bg-gradient-to-br from-brand-red to-red-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">MG</div>
                      <div class="flex-1">
                        <textarea class="w-full border border-surface-tertiary rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-navy-100" rows="2" placeholder="Add a comment..."></textarea>
                        <div class="flex justify-end mt-2">
                          <button class="px-4 py-1.5 bg-navy-700 text-white rounded-lg text-xs font-medium hover:bg-navy-800 transition-colors">Post Comment</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Sidebar -->
            <div class="space-y-6">
              <!-- Approval Workflow -->
              <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden">
                <div class="px-6 py-4 border-b border-surface-tertiary">
                  <h3 class="font-semibold text-content-primary">Approval Workflow</h3>
                </div>
                <div class="p-6">
                  \${approvalSteps || '<p class="text-sm text-content-muted">No approval workflow configured.</p>'}
                </div>
              </div>

              <!-- AI Insights -->
              <div class="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl shadow-card border border-purple-100 overflow-hidden">
                <div class="px-6 py-4 border-b border-purple-100 flex items-center gap-2">
                  <div class="w-6 h-6 bg-purple-600 rounded-lg flex items-center justify-center">
                    <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                  </div>
                  <h3 class="font-semibold text-purple-900">AI Insights</h3>
                </div>
                <div class="p-5 space-y-3">
                  <div class="flex items-start gap-2">
                    <svg class="w-4 h-4 text-success mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                    <p class="text-xs text-purple-800">Invoice amounts match existing contract terms</p>
                  </div>
                  <div class="flex items-start gap-2">
                    <svg class="w-4 h-4 text-success mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                    <p class="text-xs text-purple-800">Vendor identity verified in our records</p>
                  </div>
                  <div class="flex items-start gap-2">
                    <svg class="w-4 h-4 text-warning mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg>
                    <p class="text-xs text-purple-800">Amount exceeds auto-approval threshold (€40,000)</p>
                  </div>
                  <div class="flex items-start gap-2">
                    <svg class="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <p class="text-xs text-purple-800">Similar invoice processed 32 days ago (INV-2025-0478)</p>
                  </div>
                </div>
              </div>

              <!-- Related Documents -->
              <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden">
                <div class="px-6 py-4 border-b border-surface-tertiary">
                  <h3 class="font-semibold text-content-primary">Related Documents</h3>
                </div>
                <div class="p-4 space-y-2">
                  <div class="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-primary transition-colors cursor-pointer">
                    <div class="w-8 h-8 bg-danger-light rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg class="w-4 h-4 text-danger" fill="currentColor" viewBox="0 0 24 24"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="text-sm font-medium text-content-primary truncate">\${inv.number}.pdf</div>
                      <div class="text-xs text-content-muted">Original invoice</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-primary transition-colors cursor-pointer">
                    <div class="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="text-sm font-medium text-content-primary truncate">Service Contract</div>
                      <div class="text-xs text-content-muted">Vendor agreement</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-primary transition-colors cursor-pointer">
                    <div class="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="text-sm font-medium text-content-primary truncate">Purchase Order</div>
                      <div class="text-xs text-content-muted">PO-2026-0045</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        \`;

        document.getElementById('invoice-detail-content').innerHTML += detailHtml;
      } catch(e) {
        console.error('Error loading invoice:', e);
        document.getElementById('invoice-detail-content').innerHTML = '<div class="text-center py-12"><p class="text-content-muted">Failed to load invoice details.</p><a href="/invoices" class="text-brand-red text-sm mt-2 inline-block">Return to invoices</a></div>';
      }
    }

    async function approveInvoice(id) {
      if (!confirm('Are you sure you want to approve this invoice?')) return;
      try {
        const res = await fetch('/api/invoices/' + id + '/approve', { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          alert('Invoice approved successfully!');
          window.location.reload();
        }
      } catch(e) { alert('Failed to approve invoice.'); }
    }

    async function rejectInvoice(id) {
      const reason = prompt('Please provide a reason for rejection:');
      if (!reason) return;
      try {
        const res = await fetch('/api/invoices/' + id + '/reject', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({reason}) });
        const data = await res.json();
        if (data.success) {
          alert('Invoice rejected.');
          window.location.reload();
        }
      } catch(e) { alert('Failed to reject invoice.'); }
    }

    loadInvoiceDetail();
  </script>
`) + closeLayout
