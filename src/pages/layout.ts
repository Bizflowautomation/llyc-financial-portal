export const baseHead = (title: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — LLYC Client Portal</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            navy: { 50:'#f0f3f8', 100:'#d9e0ec', 200:'#b3c1d9', 300:'#8da2c6', 400:'#6783b3', 500:'#4a6899', 600:'#34507a', 700:'#1E293B', 800:'#162033', 900:'#0f172a' },
            brand: { red: '#DC2626', 'red-light': '#FEE2E2', 'red-dark': '#991B1B' },
            surface: { primary: '#F8FAFC', secondary: '#F1F5F9', tertiary: '#E2E8F0' },
            content: { primary: '#1E293B', secondary: '#334155', tertiary: '#64748B', muted: '#94A3B8' },
            success: { DEFAULT:'#059669', light:'#D1FAE5', dark:'#065F46' },
            warning: { DEFAULT:'#D97706', light:'#FEF3C7', dark:'#92400E' },
            danger: { DEFAULT:'#DC2626', light:'#FEE2E2', dark:'#991B1B' }
          },
          fontFamily: {
            sans: ['Inter', 'system-ui', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace']
          },
          boxShadow: {
            'card': '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
            'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
            'elevated': '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.04)',
            'modal': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
          }
        }
      }
    }
  </script>
  <style>
    * { font-family: 'Inter', system-ui, sans-serif; }
    .font-mono { font-family: 'JetBrains Mono', monospace; }
    .scrollbar-thin::-webkit-scrollbar { width: 6px; }
    .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
    .scrollbar-thin::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 3px; }
    .scrollbar-thin::-webkit-scrollbar-thumb:hover { background: #94A3B8; }
    @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
    @keyframes slideIn { from { opacity:0; transform:translateX(-12px); } to { opacity:1; transform:translateX(0); } }
    @keyframes pulse-dot { 0%,100% { opacity:1; } 50% { opacity:.4; } }
    @keyframes shimmer { 0% { background-position:-200% 0; } 100% { background-position:200% 0; } }
    .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
    .animate-slideIn { animation: slideIn 0.3s ease-out forwards; }
    .pulse-dot { animation: pulse-dot 2s ease-in-out infinite; }
    .skeleton { background: linear-gradient(90deg, #E2E8F0 25%, #F1F5F9 50%, #E2E8F0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
    .dropdown-enter { animation: fadeIn 0.15s ease-out; }
    input:focus, select:focus, textarea:focus { outline: none; box-shadow: 0 0 0 3px rgba(30,41,59,0.1); border-color: #1E293B; }
    .status-badge { padding: 2px 10px; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.025em; text-transform: uppercase; }
    .nav-link { transition: all 0.2s ease; border-left: 3px solid transparent; }
    .nav-link:hover, .nav-link.active { background: rgba(255,255,255,0.08); border-left-color: #DC2626; }
    .nav-link.active { background: rgba(255,255,255,0.12); }
    .chart-container { position: relative; }
    .tooltip { position: absolute; background: #1E293B; color: white; padding: 6px 12px; border-radius: 6px; font-size: 12px; pointer-events: none; white-space: nowrap; z-index: 50; }
    .tooltip::after { content: ''; position: absolute; top: 100%; left: 50%; transform: translateX(-50%); border: 5px solid transparent; border-top-color: #1E293B; }
  </style>
</head>
`

export const dashboardLayout = (title: string, activeNav: string, content: string) => `
${baseHead(title)}
<body class="bg-surface-primary min-h-screen">
  <!-- Mobile Header -->
  <div class="lg:hidden fixed top-0 left-0 right-0 z-50 bg-navy-700 text-white h-16 flex items-center justify-between px-4 shadow-lg">
    <button onclick="toggleSidebar()" class="p-2 rounded-lg hover:bg-white/10 transition-colors" aria-label="Toggle menu">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
    </button>
    <div class="flex items-center gap-2">
      <div class="w-8 h-8 bg-brand-red rounded-lg flex items-center justify-center font-bold text-sm">LL</div>
      <span class="font-semibold text-sm">LLYC Portal</span>
    </div>
    <button onclick="toggleNotifications()" class="p-2 rounded-lg hover:bg-white/10 transition-colors relative">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
      <span id="mobile-notif-badge" class="absolute -top-1 -right-1 w-5 h-5 bg-brand-red rounded-full text-xs flex items-center justify-center font-bold">3</span>
    </button>
  </div>

  <!-- Sidebar Overlay (Mobile) -->
  <div id="sidebar-overlay" class="fixed inset-0 bg-black/50 z-40 lg:hidden hidden" onclick="toggleSidebar()"></div>

  <!-- Sidebar -->
  <aside id="sidebar" class="fixed top-0 left-0 h-full w-[260px] bg-navy-700 text-white z-50 transform -translate-x-full lg:translate-x-0 transition-transform duration-300 flex flex-col shadow-2xl">
    <!-- Logo -->
    <div class="h-16 flex items-center px-5 border-b border-white/10 flex-shrink-0">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 bg-brand-red rounded-lg flex items-center justify-center font-bold text-sm tracking-tight">LL</div>
        <div>
          <div class="font-bold text-sm tracking-wide">LLYC</div>
          <div class="text-[10px] text-white/50 uppercase tracking-widest">Client Portal</div>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-thin">
      <div class="text-[10px] uppercase tracking-widest text-white/30 font-semibold px-3 mb-2">Main</div>
      <a href="/dashboard" class="nav-link flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm ${activeNav === 'dashboard' ? 'active' : ''}">
        <svg class="w-[18px] h-[18px] opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
        <span>Dashboard</span>
      </a>
      
      <div class="text-[10px] uppercase tracking-widest text-white/30 font-semibold px-3 mt-5 mb-2">Financial</div>
      <a href="/invoices" class="nav-link flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm ${activeNav === 'invoices' ? 'active' : ''}">
        <svg class="w-[18px] h-[18px] opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
        <span>Invoices</span>
        <span class="ml-auto bg-brand-red/20 text-brand-red text-xs font-bold px-2 py-0.5 rounded-full">12</span>
      </a>
      <a href="/documents" class="nav-link flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm ${activeNav === 'documents' ? 'active' : ''}">
        <svg class="w-[18px] h-[18px] opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>
        <span>Documents</span>
      </a>
      <a href="/reports" class="nav-link flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm ${activeNav === 'reports' ? 'active' : ''}">
        <svg class="w-[18px] h-[18px] opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
        <span>Reports</span>
      </a>

      <div class="text-[10px] uppercase tracking-widest text-white/30 font-semibold px-3 mt-5 mb-2">System</div>
      <a href="/settings" class="nav-link flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm ${activeNav === 'settings' ? 'active' : ''}">
        <svg class="w-[18px] h-[18px] opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
        <span>Settings</span>
      </a>
    </nav>

    <!-- User Section -->
    <div class="p-4 border-t border-white/10 flex-shrink-0">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-full bg-gradient-to-br from-brand-red to-red-700 flex items-center justify-center text-sm font-bold flex-shrink-0">MG</div>
        <div class="min-w-0 flex-1">
          <div class="text-sm font-medium truncate">María García</div>
          <div class="text-xs text-white/40 truncate">Client Admin</div>
        </div>
        <button onclick="handleLogout()" class="p-1.5 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0" title="Sign out">
          <svg class="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
        </button>
      </div>
    </div>
  </aside>

  <!-- Main Content -->
  <div class="lg:ml-[260px] min-h-screen pt-16 lg:pt-0">
    <!-- Top Bar -->
    <header class="h-16 bg-white border-b border-surface-tertiary flex items-center justify-between px-6 sticky top-0 lg:top-0 z-30">
      <div>
        <h1 class="text-lg font-semibold text-content-primary">${title}</h1>
      </div>
      <div class="flex items-center gap-3">
        <!-- Search -->
        <div class="hidden md:flex items-center bg-surface-primary border border-surface-tertiary rounded-lg px-3 py-1.5 gap-2 w-64 focus-within:border-navy-700 transition-colors">
          <svg class="w-4 h-4 text-content-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <input type="text" placeholder="Search..." class="bg-transparent border-none text-sm text-content-secondary placeholder-content-muted w-full focus:outline-none focus:ring-0" style="box-shadow:none">
        </div>
        
        <!-- AI Agent Status -->
        <div class="hidden sm:flex items-center gap-2 bg-success-light text-success-dark px-3 py-1.5 rounded-lg">
          <span class="w-2 h-2 bg-success rounded-full pulse-dot"></span>
          <span class="text-xs font-medium">AI Agent Active</span>
        </div>

        <!-- Notifications -->
        <div class="relative">
          <button onclick="toggleNotifications()" class="p-2 rounded-lg hover:bg-surface-primary transition-colors relative">
            <svg class="w-5 h-5 text-content-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
            <span id="notif-badge" class="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 bg-brand-red rounded-full text-[10px] flex items-center justify-center font-bold text-white min-w-[18px] min-h-[18px]">3</span>
          </button>
          <!-- Notification Dropdown -->
          <div id="notif-dropdown" class="hidden absolute right-0 top-12 w-80 bg-white rounded-xl shadow-modal border border-surface-tertiary overflow-hidden dropdown-enter z-50">
            <div class="px-4 py-3 border-b border-surface-tertiary flex items-center justify-between">
              <span class="font-semibold text-sm text-content-primary">Notifications</span>
              <button class="text-xs text-brand-red hover:text-brand-red-dark font-medium">Mark all read</button>
            </div>
            <div id="notif-list" class="max-h-80 overflow-y-auto"></div>
            <div class="px-4 py-2.5 border-t border-surface-tertiary text-center">
              <a href="#" class="text-xs text-brand-red hover:text-brand-red-dark font-medium">View all notifications</a>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Page Content -->
    <main class="p-4 md:p-6">
      ${content}
    </main>
  </div>

  <script>
    function toggleSidebar() {
      const sidebar = document.getElementById('sidebar');
      const overlay = document.getElementById('sidebar-overlay');
      sidebar.classList.toggle('-translate-x-full');
      overlay.classList.toggle('hidden');
    }
    function toggleNotifications() {
      const dd = document.getElementById('notif-dropdown');
      dd.classList.toggle('hidden');
    }
    document.addEventListener('click', (e) => {
      const dd = document.getElementById('notif-dropdown');
      if (dd && !dd.closest('.relative')?.contains(e.target)) dd.classList.add('hidden');
    });
    function handleLogout() {
      localStorage.removeItem('llyc_token');
      localStorage.removeItem('llyc_user');
      window.location.href = '/login';
    }
    // Load notifications
    async function loadNotifications() {
      try {
        const res = await fetch('/api/notifications');
        const data = await res.json();
        const list = document.getElementById('notif-list');
        if (!list) return;
        const icons = { urgent:'🔴', action:'🟡', info:'🔵', success:'🟢', warning:'🟠' };
        list.innerHTML = data.map(n => \`
          <div class="px-4 py-3 hover:bg-surface-primary transition-colors cursor-pointer border-b border-surface-tertiary/50 \${n.read ? 'opacity-60' : ''}">
            <div class="flex items-start gap-3">
              <span class="text-sm mt-0.5">\${icons[n.type] || '🔵'}</span>
              <div class="flex-1 min-w-0">
                <div class="text-sm font-medium text-content-primary">\${n.title}</div>
                <div class="text-xs text-content-tertiary mt-0.5">\${n.message}</div>
                <div class="text-[10px] text-content-muted mt-1">\${n.time}</div>
              </div>
              \${!n.read ? '<span class="w-2 h-2 bg-brand-red rounded-full mt-1.5 flex-shrink-0"></span>' : ''}
            </div>
          </div>
        \`).join('');
      } catch(e) { console.error('Failed to load notifications', e); }
    }
    loadNotifications();
  </script>
`

export const closeLayout = `
</body>
</html>
`
