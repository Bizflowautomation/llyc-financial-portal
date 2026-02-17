import { dashboardLayout, closeLayout } from './layout'

export const documentsPage = () => dashboardLayout('Documents', 'documents', `
  <!-- Header -->
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
    <div>
      <p class="text-sm text-content-tertiary mt-1">Upload, organize, and manage your financial documents</p>
    </div>
    <div class="flex items-center gap-2">
      <div class="flex bg-surface-primary border border-surface-tertiary rounded-lg overflow-hidden">
        <button id="view-grid" onclick="setView('grid')" class="px-3 py-1.5 text-sm font-medium bg-navy-700 text-white transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
        </button>
        <button id="view-list" onclick="setView('list')" class="px-3 py-1.5 text-sm font-medium text-content-tertiary hover:text-content-primary transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
        </button>
      </div>
    </div>
  </div>

  <!-- Upload Zone -->
  <div id="upload-zone" class="bg-white rounded-xl shadow-card border-2 border-dashed border-surface-tertiary hover:border-navy-300 transition-colors p-8 mb-6 text-center cursor-pointer animate-fadeIn"
    ondragover="handleDragOver(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event)" onclick="document.getElementById('file-input').click()">
    <input type="file" id="file-input" class="hidden" multiple accept=".pdf,.xlsx,.xls,.doc,.docx,.csv,.jpg,.jpeg,.png" onchange="handleFileSelect(this.files)">
    <div class="mx-auto w-16 h-16 bg-navy-50 rounded-2xl flex items-center justify-center mb-4">
      <svg class="w-8 h-8 text-navy-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
    </div>
    <h3 class="text-base font-semibold text-content-primary mb-1">Drop files here or click to upload</h3>
    <p class="text-sm text-content-muted">PDF, Excel, Word, CSV, or images • Max 25 MB per file</p>
    <div class="flex items-center justify-center gap-2 mt-3">
      <span class="w-2 h-2 bg-purple-500 rounded-full pulse-dot"></span>
      <span class="text-xs text-purple-600 font-medium">AI will automatically extract and categorize data</span>
    </div>
  </div>

  <!-- Upload Progress (hidden by default) -->
  <div id="upload-progress" class="hidden bg-white rounded-xl shadow-card border border-surface-tertiary/50 p-4 mb-6 space-y-3">
    <div class="flex items-center justify-between">
      <h4 class="text-sm font-semibold text-content-primary">Uploading Documents</h4>
      <button onclick="document.getElementById('upload-progress').classList.add('hidden')" class="text-content-muted hover:text-content-primary">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    </div>
    <div id="upload-items"></div>
  </div>

  <!-- Category Filters -->
  <div class="flex flex-wrap items-center gap-2 mb-6 animate-fadeIn" style="animation-delay:0.1s">
    <button class="doc-cat-btn active px-3 py-1.5 rounded-lg text-xs font-medium" data-cat="all" onclick="filterDocs('all')">All Documents</button>
    <button class="doc-cat-btn px-3 py-1.5 rounded-lg text-xs font-medium" data-cat="invoices" onclick="filterDocs('invoices')">
      <svg class="w-3.5 h-3.5 inline mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
      Invoices
    </button>
    <button class="doc-cat-btn px-3 py-1.5 rounded-lg text-xs font-medium" data-cat="contracts" onclick="filterDocs('contracts')">
      <svg class="w-3.5 h-3.5 inline mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
      Contracts
    </button>
    <button class="doc-cat-btn px-3 py-1.5 rounded-lg text-xs font-medium" data-cat="reports" onclick="filterDocs('reports')">
      <svg class="w-3.5 h-3.5 inline mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
      Reports
    </button>
    <button class="doc-cat-btn px-3 py-1.5 rounded-lg text-xs font-medium" data-cat="receipts" onclick="filterDocs('receipts')">Receipts</button>
    <button class="doc-cat-btn px-3 py-1.5 rounded-lg text-xs font-medium" data-cat="tax" onclick="filterDocs('tax')">Tax Forms</button>
    <button class="doc-cat-btn px-3 py-1.5 rounded-lg text-xs font-medium" data-cat="statements" onclick="filterDocs('statements')">Statements</button>
  </div>

  <!-- Document Grid View -->
  <div id="doc-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    <!-- Populated by JS -->
  </div>

  <!-- Document List View (hidden) -->
  <div id="doc-list" class="hidden bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden">
    <table class="w-full">
      <thead>
        <tr class="border-b border-surface-tertiary bg-surface-primary/50">
          <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider">Name</th>
          <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider hidden sm:table-cell">Category</th>
          <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider hidden md:table-cell">Size</th>
          <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider hidden md:table-cell">Upload Date</th>
          <th class="text-left px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider">AI Status</th>
          <th class="text-right px-5 py-3 text-xs font-semibold text-content-tertiary uppercase tracking-wider">Actions</th>
        </tr>
      </thead>
      <tbody id="doc-list-body" class="divide-y divide-surface-tertiary/50"></tbody>
    </table>
  </div>

  <style>
    .doc-cat-btn { background: #F1F5F9; color: #64748B; }
    .doc-cat-btn:hover { background: #E2E8F0; }
    .doc-cat-btn.active { background: #1E293B; color: white; }
    #upload-zone.drag-over { border-color: #1E293B; background: #F8FAFC; }
  </style>

  <script>
    let allDocs = [];
    let currentView = 'grid';
    let currentCat = 'all';

    const fileIcons = {
      pdf: '<svg class="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 24 24"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>',
      xlsx: '<svg class="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 24 24"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>',
      doc: '<svg class="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>'
    };

    const catColors = {
      invoices: 'bg-red-50 text-red-700', contracts: 'bg-blue-50 text-blue-700',
      reports: 'bg-purple-50 text-purple-700', receipts: 'bg-green-50 text-green-700',
      tax: 'bg-orange-50 text-orange-700', statements: 'bg-indigo-50 text-indigo-700',
      proposals: 'bg-pink-50 text-pink-700'
    };

    async function loadDocuments() {
      const res = await fetch('/api/documents');
      const data = await res.json();
      allDocs = data.documents;
      renderDocs(allDocs);
    }

    function renderDocs(docs) {
      // Grid view
      const grid = document.getElementById('doc-grid');
      grid.innerHTML = docs.map((doc, i) => \`
        <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 hover:shadow-card-hover transition-all duration-200 overflow-hidden animate-fadeIn cursor-pointer group" style="animation-delay:\${i*0.03}s">
          <div class="p-4">
            <div class="flex items-start justify-between mb-3">
              <div class="w-12 h-14 bg-surface-primary rounded-lg flex items-center justify-center">
                \${fileIcons[doc.type] || fileIcons.pdf}
              </div>
              <button class="p-1.5 rounded-lg hover:bg-surface-secondary opacity-0 group-hover:opacity-100 transition-all">
                <svg class="w-4 h-4 text-content-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"/></svg>
              </button>
            </div>
            <h4 class="text-sm font-medium text-content-primary truncate mb-1">\${doc.name}</h4>
            <div class="flex items-center gap-2 mb-3">
              <span class="text-xs px-2 py-0.5 rounded-full \${catColors[doc.category] || 'bg-gray-100 text-gray-600'}">\${doc.category}</span>
              <span class="text-xs text-content-muted">\${doc.size}</span>
            </div>
            <div class="flex items-center gap-1.5">
              \${doc.status === 'processing' 
                ? '<span class="w-1.5 h-1.5 bg-warning rounded-full pulse-dot"></span><span class="text-xs text-warning font-medium">' + doc.aiStatus + '</span>'
                : '<span class="w-1.5 h-1.5 bg-success rounded-full"></span><span class="text-xs text-success font-medium">' + doc.aiStatus + '</span>'
              }
            </div>
          </div>
          <div class="px-4 py-2.5 bg-surface-primary/50 border-t border-surface-tertiary/50 flex items-center justify-between">
            <span class="text-[11px] text-content-muted">\${new Date(doc.uploadDate).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'})}</span>
            <div class="flex items-center gap-1">
              <button class="p-1 rounded hover:bg-surface-secondary transition-colors" title="Download">
                <svg class="w-3.5 h-3.5 text-content-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              </button>
              <button class="p-1 rounded hover:bg-surface-secondary transition-colors" title="Delete">
                <svg class="w-3.5 h-3.5 text-content-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </div>
        </div>
      \`).join('');

      // List view
      const listBody = document.getElementById('doc-list-body');
      listBody.innerHTML = docs.map((doc, i) => \`
        <tr class="hover:bg-surface-primary/50 transition-colors animate-fadeIn" style="animation-delay:\${i*0.02}s">
          <td class="px-5 py-3.5">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-surface-primary rounded-lg flex items-center justify-center flex-shrink-0">
                <svg class="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>
              </div>
              <span class="text-sm font-medium text-content-primary truncate">\${doc.name}</span>
            </div>
          </td>
          <td class="px-5 py-3.5 hidden sm:table-cell">
            <span class="text-xs px-2 py-0.5 rounded-full \${catColors[doc.category] || 'bg-gray-100 text-gray-600'}">\${doc.category}</span>
          </td>
          <td class="px-5 py-3.5 hidden md:table-cell"><span class="text-sm text-content-secondary">\${doc.size}</span></td>
          <td class="px-5 py-3.5 hidden md:table-cell"><span class="text-sm text-content-secondary">\${new Date(doc.uploadDate).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'})}</span></td>
          <td class="px-5 py-3.5">
            <div class="flex items-center gap-1.5">
              \${doc.status === 'processing'
                ? '<span class="w-1.5 h-1.5 bg-warning rounded-full pulse-dot"></span><span class="text-xs text-warning font-medium">' + doc.aiStatus + '</span>'
                : '<span class="w-1.5 h-1.5 bg-success rounded-full"></span><span class="text-xs text-success font-medium">' + doc.aiStatus + '</span>'
              }
            </div>
          </td>
          <td class="px-5 py-3.5 text-right">
            <div class="flex items-center justify-end gap-1">
              <button class="p-1.5 rounded-lg hover:bg-surface-secondary transition-colors"><svg class="w-4 h-4 text-content-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg></button>
              <button class="p-1.5 rounded-lg hover:bg-surface-secondary transition-colors"><svg class="w-4 h-4 text-content-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
            </div>
          </td>
        </tr>
      \`).join('');
    }

    function setView(view) {
      currentView = view;
      document.getElementById('doc-grid').classList.toggle('hidden', view !== 'grid');
      document.getElementById('doc-list').classList.toggle('hidden', view !== 'list');
      document.getElementById('view-grid').classList.toggle('bg-navy-700', view === 'grid');
      document.getElementById('view-grid').classList.toggle('text-white', view === 'grid');
      document.getElementById('view-grid').classList.toggle('text-content-tertiary', view !== 'grid');
      document.getElementById('view-list').classList.toggle('bg-navy-700', view === 'list');
      document.getElementById('view-list').classList.toggle('text-white', view === 'list');
      document.getElementById('view-list').classList.toggle('text-content-tertiary', view !== 'list');
    }

    function filterDocs(cat) {
      currentCat = cat;
      document.querySelectorAll('.doc-cat-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.cat === cat));
      const filtered = cat === 'all' ? allDocs : allDocs.filter(d => d.category === cat);
      renderDocs(filtered);
    }

    function handleDragOver(e) {
      e.preventDefault();
      document.getElementById('upload-zone').classList.add('drag-over');
    }
    function handleDragLeave(e) {
      e.preventDefault();
      document.getElementById('upload-zone').classList.remove('drag-over');
    }
    function handleDrop(e) {
      e.preventDefault();
      document.getElementById('upload-zone').classList.remove('drag-over');
      handleFileSelect(e.dataTransfer.files);
    }
    function handleFileSelect(files) {
      if (!files.length) return;
      const progress = document.getElementById('upload-progress');
      const items = document.getElementById('upload-items');
      progress.classList.remove('hidden');
      
      Array.from(files).forEach((file, i) => {
        const id = 'upload_' + Date.now() + '_' + i;
        items.innerHTML += \`
          <div id="\${id}" class="flex items-center gap-3 p-3 bg-surface-primary rounded-lg">
            <div class="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg class="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium text-content-primary truncate">\${file.name}</div>
              <div class="text-xs text-content-muted">\${(file.size / 1024).toFixed(0)} KB</div>
              <div class="mt-1.5 h-1.5 bg-surface-tertiary rounded-full overflow-hidden">
                <div class="h-full bg-navy-700 rounded-full transition-all duration-1000" style="width:0%" id="\${id}-bar"></div>
              </div>
            </div>
            <div id="\${id}-status" class="flex-shrink-0">
              <svg class="w-4 h-4 text-content-muted animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
            </div>
          </div>
        \`;
        
        // Simulate upload progress
        let progress_val = 0;
        const interval = setInterval(() => {
          progress_val += Math.random() * 30;
          if (progress_val >= 100) {
            progress_val = 100;
            clearInterval(interval);
            const bar = document.getElementById(id + '-bar');
            const status = document.getElementById(id + '-status');
            if (bar) bar.style.width = '100%';
            if (status) status.innerHTML = '<svg class="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>';
            
            setTimeout(() => {
              if (status) status.innerHTML = '<span class="text-xs text-purple-600 font-medium flex items-center gap-1"><span class="w-1.5 h-1.5 bg-purple-500 rounded-full pulse-dot"></span>AI Processing</span>';
              setTimeout(() => {
                if (status) status.innerHTML = '<span class="text-xs text-success font-medium">✓ Complete</span>';
              }, 2000);
            }, 500);
          }
          const bar = document.getElementById(id + '-bar');
          if (bar) bar.style.width = Math.min(progress_val, 100) + '%';
        }, 300);
      });
    }

    loadDocuments();
  </script>
`) + closeLayout
