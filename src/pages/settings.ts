import { dashboardLayout, closeLayout } from './layout'

export const settingsPage = () => dashboardLayout('Settings', 'settings', `
  <div class="max-w-4xl">
    <!-- Profile Section -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden mb-6 animate-fadeIn">
      <div class="px-6 py-4 border-b border-surface-tertiary">
        <h3 class="font-semibold text-content-primary">Profile Information</h3>
        <p class="text-xs text-content-tertiary mt-0.5">Manage your account details</p>
      </div>
      <div class="p-6">
        <div class="flex items-start gap-6 mb-6">
          <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-red to-red-700 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">MG</div>
          <div>
            <h4 class="text-lg font-semibold text-content-primary">María García</h4>
            <p class="text-sm text-content-tertiary">Client Administrator</p>
            <p class="text-sm text-content-muted mt-1">Grupo Empresarial Iberia</p>
            <button class="mt-2 text-xs text-brand-red font-medium hover:text-brand-red-dark">Change avatar</button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-content-secondary mb-1.5">Full Name</label>
            <input type="text" value="María García" class="w-full px-3 py-2 border border-surface-tertiary rounded-lg text-sm bg-surface-primary">
          </div>
          <div>
            <label class="block text-sm font-medium text-content-secondary mb-1.5">Email</label>
            <input type="email" value="client@llyc.net" class="w-full px-3 py-2 border border-surface-tertiary rounded-lg text-sm bg-surface-primary">
          </div>
          <div>
            <label class="block text-sm font-medium text-content-secondary mb-1.5">Phone</label>
            <input type="tel" value="+34 612 345 678" class="w-full px-3 py-2 border border-surface-tertiary rounded-lg text-sm bg-surface-primary">
          </div>
          <div>
            <label class="block text-sm font-medium text-content-secondary mb-1.5">Company</label>
            <input type="text" value="Grupo Empresarial Iberia" class="w-full px-3 py-2 border border-surface-tertiary rounded-lg text-sm bg-surface-primary" readonly>
          </div>
        </div>
        <div class="flex justify-end mt-6">
          <button class="px-4 py-2 bg-navy-700 text-white rounded-lg text-sm font-medium hover:bg-navy-800 transition-colors">Save Changes</button>
        </div>
      </div>
    </div>

    <!-- Notification Preferences -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden mb-6 animate-fadeIn" style="animation-delay:0.05s">
      <div class="px-6 py-4 border-b border-surface-tertiary">
        <h3 class="font-semibold text-content-primary">Notification Preferences</h3>
        <p class="text-xs text-content-tertiary mt-0.5">Control what notifications you receive</p>
      </div>
      <div class="divide-y divide-surface-tertiary/50">
        <div class="px-6 py-4 flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-content-primary">Invoice Approvals</div>
            <div class="text-xs text-content-muted">Get notified when invoices need your approval</div>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked class="sr-only peer">
            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy-700"></div>
          </label>
        </div>
        <div class="px-6 py-4 flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-content-primary">Payment Confirmations</div>
            <div class="text-xs text-content-muted">Receive confirmation when payments are processed</div>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked class="sr-only peer">
            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy-700"></div>
          </label>
        </div>
        <div class="px-6 py-4 flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-content-primary">Overdue Alerts</div>
            <div class="text-xs text-content-muted">Alert when invoices become overdue</div>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked class="sr-only peer">
            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy-700"></div>
          </label>
        </div>
        <div class="px-6 py-4 flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-content-primary">AI Agent Reports</div>
            <div class="text-xs text-content-muted">Automated reports from the AI accounting agent</div>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked class="sr-only peer">
            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy-700"></div>
          </label>
        </div>
        <div class="px-6 py-4 flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-content-primary">Budget Alerts</div>
            <div class="text-xs text-content-muted">Notify when budget thresholds are approached</div>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" class="sr-only peer">
            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy-700"></div>
          </label>
        </div>
      </div>
    </div>

    <!-- Security -->
    <div class="bg-white rounded-xl shadow-card border border-surface-tertiary/50 overflow-hidden mb-6 animate-fadeIn" style="animation-delay:0.1s">
      <div class="px-6 py-4 border-b border-surface-tertiary">
        <h3 class="font-semibold text-content-primary">Security</h3>
        <p class="text-xs text-content-tertiary mt-0.5">Manage your security settings</p>
      </div>
      <div class="p-6 space-y-4">
        <div class="flex items-center justify-between p-4 bg-surface-primary rounded-lg border border-surface-tertiary/50">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-navy-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-navy-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
            </div>
            <div>
              <div class="text-sm font-medium text-content-primary">Password</div>
              <div class="text-xs text-content-muted">Last changed 45 days ago</div>
            </div>
          </div>
          <button class="px-3 py-1.5 border border-surface-tertiary rounded-lg text-xs font-medium text-content-secondary hover:bg-surface-secondary transition-colors">Change</button>
        </div>
        <div class="flex items-center justify-between p-4 bg-surface-primary rounded-lg border border-surface-tertiary/50">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-success-light rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
            </div>
            <div>
              <div class="text-sm font-medium text-content-primary">Two-Factor Authentication</div>
              <div class="text-xs text-success font-medium">Enabled</div>
            </div>
          </div>
          <button class="px-3 py-1.5 border border-surface-tertiary rounded-lg text-xs font-medium text-content-secondary hover:bg-surface-secondary transition-colors">Manage</button>
        </div>
        <div class="flex items-center justify-between p-4 bg-surface-primary rounded-lg border border-surface-tertiary/50">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
            </div>
            <div>
              <div class="text-sm font-medium text-content-primary">Active Sessions</div>
              <div class="text-xs text-content-muted">2 devices logged in</div>
            </div>
          </div>
          <button class="px-3 py-1.5 border border-surface-tertiary rounded-lg text-xs font-medium text-content-secondary hover:bg-surface-secondary transition-colors">View</button>
        </div>
      </div>
    </div>

    <!-- AI Agent Settings -->
    <div class="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl shadow-card border border-purple-100 overflow-hidden animate-fadeIn" style="animation-delay:0.15s">
      <div class="px-6 py-4 border-b border-purple-100 flex items-center gap-2">
        <div class="w-6 h-6 bg-purple-600 rounded-lg flex items-center justify-center">
          <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
        </div>
        <h3 class="font-semibold text-purple-900">AI Agent Configuration</h3>
      </div>
      <div class="p-6 space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-purple-900">Auto-approve invoices under threshold</div>
            <div class="text-xs text-purple-600">Currently set to €5,000</div>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked class="sr-only peer">
            <div class="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
          </label>
        </div>
        <div>
          <label class="block text-sm font-medium text-purple-900 mb-1.5">Auto-approval Threshold</label>
          <div class="flex items-center gap-2">
            <span class="text-sm text-purple-600">€</span>
            <input type="number" value="5000" class="w-32 px-3 py-2 border border-purple-200 rounded-lg text-sm bg-white font-mono">
          </div>
        </div>
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-purple-900">AI document categorization</div>
            <div class="text-xs text-purple-600">Automatically categorize uploaded documents</div>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked class="sr-only peer">
            <div class="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
          </label>
        </div>
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-purple-900">Smart duplicate detection</div>
            <div class="text-xs text-purple-600">Flag potential duplicate invoices</div>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked class="sr-only peer">
            <div class="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
          </label>
        </div>
      </div>
    </div>
  </div>
`) + closeLayout
