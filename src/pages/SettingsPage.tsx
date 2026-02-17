import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { mockSettings } from '@/data/mock';
import { cn } from '@/utils';
import {
  User, Bell, Shield, Sparkles, Save, Camera,
  Monitor, Smartphone, Clock, Trash2, Key, Mail,
} from 'lucide-react';

type SettingsTab = 'profile' | 'notifications' | 'security' | 'ai';

const tabs: { key: SettingsTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'security', label: 'Security', icon: Shield },
  { key: 'ai', label: 'AI Agent', icon: Sparkles },
];

export function SettingsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [settings, setSettings] = useState(mockSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleNotification = (key: keyof typeof settings.notifications) => {
    setSettings((s) => ({
      ...s,
      notifications: { ...s.notifications, [key]: !s.notifications[key] },
    }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-xl font-bold text-content-primary">Settings</h1>
        <p className="text-sm text-content-tertiary mt-0.5">Manage your account preferences and security.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Tab navigation - vertical on desktop */}
        <nav className="md:w-48 flex-shrink-0">
          <ul className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
            {tabs.map((tab) => (
              <li key={tab.key}>
                <button
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
                    activeTab === tab.key
                      ? 'bg-navy-700/5 text-navy-700'
                      : 'text-content-tertiary hover:bg-gray-50 hover:text-content-secondary'
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Profile */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-lg border border-gray-200 shadow-card animate-fadeIn">
              <div className="px-6 py-5 border-b border-gray-100">
                <h2 className="text-base font-semibold text-content-primary">Profile Information</h2>
                <p className="text-sm text-content-tertiary mt-0.5">Update your personal details.</p>
              </div>
              <div className="p-6 space-y-5">
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-navy-700 text-white flex items-center justify-center text-xl font-bold">
                    {user?.name.split(' ').map((w) => w[0]).join('')}
                  </div>
                  <div>
                    <Button variant="outline" size="sm" icon={<Camera className="w-3.5 h-3.5" />}>
                      Change Photo
                    </Button>
                    <p className="text-xs text-content-muted mt-1">JPG, PNG. Max 2MB.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-content-primary mb-1.5">Full Name</label>
                    <input
                      type="text"
                      defaultValue={user?.name}
                      className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-content-primary mb-1.5">Email</label>
                    <input
                      type="email"
                      defaultValue={user?.email}
                      className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-content-primary mb-1.5">Company</label>
                    <input
                      type="text"
                      defaultValue={user?.company}
                      className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-content-primary mb-1.5">Role</label>
                    <input
                      type="text"
                      defaultValue={user?.role}
                      disabled
                      className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-gray-50 text-content-muted"
                    />
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
                <Button onClick={handleSave} loading={saving} icon={saved ? undefined : <Save className="w-3.5 h-3.5" />}>
                  {saved ? 'Saved!' : 'Save Changes'}
                </Button>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div className="bg-white rounded-lg border border-gray-200 shadow-card animate-fadeIn">
              <div className="px-6 py-5 border-b border-gray-100">
                <h2 className="text-base font-semibold text-content-primary">Notification Preferences</h2>
                <p className="text-sm text-content-tertiary mt-0.5">Choose what you want to be notified about.</p>
              </div>
              <div className="divide-y divide-gray-50">
                {[
                  { key: 'invoiceUpdates' as const, label: 'Invoice Updates', description: 'Get notified when invoice status changes', icon: Mail },
                  { key: 'paymentAlerts' as const, label: 'Payment Alerts', description: 'Receive alerts for payments received and sent', icon: Bell },
                  { key: 'documentUploads' as const, label: 'Document Uploads', description: 'Notify when new documents are uploaded', icon: Bell },
                  { key: 'approvalRequests' as const, label: 'Approval Requests', description: 'Get notified for pending approvals', icon: Bell },
                  { key: 'systemUpdates' as const, label: 'System Updates', description: 'Platform updates and maintenance alerts', icon: Bell },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                        <item.icon className="w-4 h-4 text-content-secondary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-content-primary">{item.label}</p>
                        <p className="text-xs text-content-tertiary">{item.description}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleNotification(item.key)}
                      className={cn(
                        'relative w-10 h-5 rounded-full transition-colors',
                        settings.notifications[item.key] ? 'bg-brand-red' : 'bg-gray-300'
                      )}
                      role="switch"
                      aria-checked={settings.notifications[item.key]}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform',
                          settings.notifications[item.key] && 'translate-x-5'
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security */}
          {activeTab === 'security' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-white rounded-lg border border-gray-200 shadow-card">
                <div className="px-6 py-5 border-b border-gray-100">
                  <h2 className="text-base font-semibold text-content-primary">Password</h2>
                  <p className="text-sm text-content-tertiary mt-0.5">Change your account password.</p>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-content-primary mb-1.5">Current Password</label>
                    <input type="password" className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-content-primary mb-1.5">New Password</label>
                      <input type="password" className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-content-primary mb-1.5">Confirm Password</label>
                      <input type="password" className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red" />
                    </div>
                  </div>
                  <Button icon={<Key className="w-3.5 h-3.5" />}>Update Password</Button>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 shadow-card">
                <div className="px-6 py-5 border-b border-gray-100">
                  <h2 className="text-base font-semibold text-content-primary">Two-Factor Authentication</h2>
                  <p className="text-sm text-content-tertiary mt-0.5">Add an extra layer of security to your account.</p>
                </div>
                <div className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center',
                      settings.security.twoFactorEnabled ? 'bg-success-light' : 'bg-gray-100'
                    )}>
                      <Shield className={cn('w-5 h-5', settings.security.twoFactorEnabled ? 'text-success' : 'text-content-muted')} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-content-primary">
                        {settings.security.twoFactorEnabled ? 'Enabled' : 'Not enabled'}
                      </p>
                      <p className="text-xs text-content-tertiary">
                        {settings.security.twoFactorEnabled ? 'Your account is secured with 2FA' : 'Protect your account with authenticator app'}
                      </p>
                    </div>
                  </div>
                  <Button variant={settings.security.twoFactorEnabled ? 'outline' : 'primary'} size="sm">
                    {settings.security.twoFactorEnabled ? 'Disable' : 'Enable 2FA'}
                  </Button>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 shadow-card">
                <div className="px-6 py-5 border-b border-gray-100">
                  <h2 className="text-base font-semibold text-content-primary">Active Sessions</h2>
                </div>
                <div className="divide-y divide-gray-50">
                  {[
                    { device: 'Chrome on macOS', ip: '192.168.1.100', time: 'Current session', icon: Monitor, current: true },
                    { device: 'Safari on iPhone', ip: '192.168.1.101', time: '2 hours ago', icon: Smartphone, current: false },
                  ].map((session, i) => (
                    <div key={i} className="flex items-center justify-between px-6 py-4">
                      <div className="flex items-center gap-3">
                        <session.icon className="w-5 h-5 text-content-muted" />
                        <div>
                          <p className="text-sm font-medium text-content-primary flex items-center gap-2">
                            {session.device}
                            {session.current && <span className="text-xs bg-success-light text-success px-1.5 py-0.5 rounded-full">Current</span>}
                          </p>
                          <p className="text-xs text-content-muted">{session.ip} • {session.time}</p>
                        </div>
                      </div>
                      {!session.current && (
                        <Button variant="ghost" size="sm" icon={<Trash2 className="w-3.5 h-3.5" />}>
                          Revoke
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI Agent */}
          {activeTab === 'ai' && (
            <div className="bg-white rounded-lg border border-gray-200 shadow-card animate-fadeIn">
              <div className="px-6 py-5 border-b border-gray-100">
                <h2 className="text-base font-semibold text-content-primary">AI Agent Configuration</h2>
                <p className="text-sm text-content-tertiary mt-0.5">Configure how the AI agent processes your documents and invoices.</p>
              </div>
              <div className="p-6 space-y-6">
                {/* Auto-approve threshold */}
                <div>
                  <label className="block text-sm font-medium text-content-primary mb-1.5">
                    Auto-Approve Threshold
                  </label>
                  <p className="text-xs text-content-tertiary mb-3">
                    Invoices below this amount will be auto-approved by the AI agent.
                  </p>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={25000}
                      step={500}
                      value={settings.aiAgent.autoApproveThreshold}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          aiAgent: { ...s.aiAgent, autoApproveThreshold: Number(e.target.value) },
                        }))
                      }
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-red"
                    />
                    <span className="text-sm font-mono font-medium text-content-primary w-20 text-right">
                      ${settings.aiAgent.autoApproveThreshold.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Auto-categorize */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-content-primary">Auto-Categorize Documents</p>
                    <p className="text-xs text-content-tertiary">AI will automatically categorize uploaded documents.</p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings((s) => ({
                        ...s,
                        aiAgent: { ...s.aiAgent, autoCategorize: !s.aiAgent.autoCategorize },
                      }))
                    }
                    className={cn(
                      'relative w-10 h-5 rounded-full transition-colors',
                      settings.aiAgent.autoCategorize ? 'bg-brand-red' : 'bg-gray-300'
                    )}
                    role="switch"
                    aria-checked={settings.aiAgent.autoCategorize}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform',
                        settings.aiAgent.autoCategorize && 'translate-x-5'
                      )}
                    />
                  </button>
                </div>

                {/* Duplicate detection */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-content-primary">Duplicate Detection</p>
                    <p className="text-xs text-content-tertiary">Flag potentially duplicate invoices and documents.</p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings((s) => ({
                        ...s,
                        aiAgent: { ...s.aiAgent, duplicateDetection: !s.aiAgent.duplicateDetection },
                      }))
                    }
                    className={cn(
                      'relative w-10 h-5 rounded-full transition-colors',
                      settings.aiAgent.duplicateDetection ? 'bg-brand-red' : 'bg-gray-300'
                    )}
                    role="switch"
                    aria-checked={settings.aiAgent.duplicateDetection}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform',
                        settings.aiAgent.duplicateDetection && 'translate-x-5'
                      )}
                    />
                  </button>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
                <Button onClick={handleSave} loading={saving}>
                  {saved ? 'Saved!' : 'Save Configuration'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
