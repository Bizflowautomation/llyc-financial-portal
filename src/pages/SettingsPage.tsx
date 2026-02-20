import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/store/authStore';
import { useUserSettings, useUpdateSettings } from '@/hooks/useApi';
import { authService } from '@/services/authService';
import { cn } from '@/utils';
import type { UserSettings } from '@/types';
import {
  User, Bell, Shield, Sparkles, Save, Camera,
  Key, Mail, CheckCircle, AlertCircle,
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
  const { data: settings, isLoading: settingsLoading } = useUserSettings();
  const updateSettings = useUpdateSettings();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [localSettings, setLocalSettings] = useState<UserSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Sync fetched settings to local state
  useEffect(() => {
    if (settings && !localSettings) {
      setLocalSettings(settings);
    }
  }, [settings, localSettings]);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    if (!localSettings) return;
    setSaving(true);
    try {
      await updateSettings.mutateAsync(localSettings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save settings:', err);
    }
    setSaving(false);
  };

  const handlePasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const newPassword = (form.elements.namedItem('newPassword') as HTMLInputElement).value;
    const confirmPassword = (form.elements.namedItem('confirmPassword') as HTMLInputElement).value;

    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setSaving(true);
    const result = await authService.updatePassword(newPassword);
    setSaving(false);

    if (result.success) {
      showToast('Password updated successfully', 'success');
      form.reset();
    } else {
      showToast(result.error || 'Failed to update password', 'error');
    }
  };

  const handleChangePhoto = () => {
    showToast('Photo upload is available in production mode', 'success');
  };

  const toggleNotification = (key: keyof UserSettings['notifications']) => {
    if (!localSettings) return;
    setLocalSettings({
      ...localSettings,
      notifications: { ...localSettings.notifications, [key]: !localSettings.notifications[key] },
    });
  };

  const s = localSettings || settings;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Toast */}
      {toast && (
        <div className={cn(
          'fixed top-4 right-4 z-[60] px-4 py-3 rounded-lg shadow-elevated flex items-center gap-2 animate-slideIn',
          toast.type === 'success' ? 'bg-success text-white' : 'bg-danger text-white'
        )}>
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      <div>
        <h1 className="text-xl font-bold text-content-primary">Settings</h1>
        <p className="text-sm text-content-tertiary mt-0.5">Manage your account preferences and security.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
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

        <div className="flex-1 min-w-0">
          {settingsLoading ? (
            <Skeleton className="h-64 rounded-lg" />
          ) : (
            <>
              {/* Profile */}
              {activeTab === 'profile' && (
                <div className="bg-white rounded-lg border border-gray-200 shadow-card animate-fadeIn">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-base font-semibold text-content-primary">Profile Information</h2>
                    <p className="text-sm text-content-tertiary mt-0.5">Update your personal details.</p>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-navy-700 text-white flex items-center justify-center text-xl font-bold">
                        {user?.name.split(' ').map((w) => w[0]).join('')}
                      </div>
                      <div>
                        <Button variant="outline" size="sm" icon={<Camera className="w-3.5 h-3.5" />} onClick={handleChangePhoto}>
                          Change Photo
                        </Button>
                        <p className="text-xs text-content-muted mt-1">JPG, PNG. Max 2MB.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-content-primary mb-1.5">Full Name</label>
                        <input type="text" defaultValue={user?.name} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-content-primary mb-1.5">Email</label>
                        <input type="email" defaultValue={user?.email} disabled className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-gray-50 text-content-muted" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-content-primary mb-1.5">Company</label>
                        <input type="text" defaultValue={user?.company} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-content-primary mb-1.5">Role</label>
                        <input type="text" defaultValue={user?.role} disabled className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-gray-50 text-content-muted" />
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
              {activeTab === 'notifications' && s && (
                <div className="bg-white rounded-lg border border-gray-200 shadow-card animate-fadeIn">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-base font-semibold text-content-primary">Notification Preferences</h2>
                    <p className="text-sm text-content-tertiary mt-0.5">Choose what you want to be notified about.</p>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {([
                      { key: 'invoiceUpdates' as const, label: 'Invoice Updates', description: 'Get notified when invoice status changes', icon: Mail },
                      { key: 'paymentAlerts' as const, label: 'Payment Alerts', description: 'Receive alerts for payments received and sent', icon: Bell },
                      { key: 'documentUploads' as const, label: 'Document Uploads', description: 'Notify when new documents are uploaded', icon: Bell },
                      { key: 'approvalRequests' as const, label: 'Approval Requests', description: 'Get notified for pending approvals', icon: Bell },
                      { key: 'systemUpdates' as const, label: 'System Updates', description: 'Platform updates and maintenance alerts', icon: Bell },
                    ]).map((item) => (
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
                          className={cn('relative w-10 h-5 rounded-full transition-colors', s.notifications[item.key] ? 'bg-brand-red' : 'bg-gray-300')}
                          role="switch"
                          aria-checked={s.notifications[item.key]}
                        >
                          <span className={cn('absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform', s.notifications[item.key] && 'translate-x-5')} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
                    <Button onClick={handleSave} loading={saving}>
                      {saved ? 'Saved!' : 'Save Preferences'}
                    </Button>
                  </div>
                </div>
              )}

              {/* Security */}
              {activeTab === 'security' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="bg-white rounded-lg border border-gray-200 shadow-card">
                    <div className="px-6 py-5 border-b border-gray-100">
                      <h2 className="text-base font-semibold text-content-primary">Change Password</h2>
                      <p className="text-sm text-content-tertiary mt-0.5">Update your account password via Supabase Auth.</p>
                    </div>
                    <form onSubmit={handlePasswordChange} className="p-6 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-content-primary mb-1.5">New Password</label>
                          <input name="newPassword" type="password" required minLength={6} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-content-primary mb-1.5">Confirm Password</label>
                          <input name="confirmPassword" type="password" required minLength={6} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red" />
                        </div>
                      </div>
                      <Button type="submit" loading={saving} icon={<Key className="w-3.5 h-3.5" />}>Update Password</Button>
                    </form>
                  </div>
                </div>
              )}

              {/* AI Agent */}
              {activeTab === 'ai' && s && (
                <div className="bg-white rounded-lg border border-gray-200 shadow-card animate-fadeIn">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-base font-semibold text-content-primary">AI Agent Configuration</h2>
                    <p className="text-sm text-content-tertiary mt-0.5">Configure how the AI agent processes your documents and invoices.</p>
                  </div>
                  <div className="p-6 space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-content-primary mb-1.5">Auto-Approve Threshold</label>
                      <p className="text-xs text-content-tertiary mb-3">Invoices below this amount will be auto-approved by the AI agent.</p>
                      <div className="flex items-center gap-3">
                        <input
                          type="range" min={0} max={25000} step={500}
                          value={s.aiAgent.autoApproveThreshold}
                          onChange={(e) => setLocalSettings((prev) => prev ? { ...prev, aiAgent: { ...prev.aiAgent, autoApproveThreshold: Number(e.target.value) } } : prev)}
                          className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-red"
                        />
                        <span className="text-sm font-mono font-medium text-content-primary w-20 text-right">
                          ${s.aiAgent.autoApproveThreshold.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-content-primary">Auto-Categorize Documents</p>
                        <p className="text-xs text-content-tertiary">AI will automatically categorize uploaded documents.</p>
                      </div>
                      <button
                        onClick={() => setLocalSettings((prev) => prev ? { ...prev, aiAgent: { ...prev.aiAgent, autoCategorize: !prev.aiAgent.autoCategorize } } : prev)}
                        className={cn('relative w-10 h-5 rounded-full transition-colors', s.aiAgent.autoCategorize ? 'bg-brand-red' : 'bg-gray-300')}
                        role="switch" aria-checked={s.aiAgent.autoCategorize}
                      >
                        <span className={cn('absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform', s.aiAgent.autoCategorize && 'translate-x-5')} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-content-primary">Duplicate Detection</p>
                        <p className="text-xs text-content-tertiary">Flag potentially duplicate invoices and documents.</p>
                      </div>
                      <button
                        onClick={() => setLocalSettings((prev) => prev ? { ...prev, aiAgent: { ...prev.aiAgent, duplicateDetection: !prev.aiAgent.duplicateDetection } } : prev)}
                        className={cn('relative w-10 h-5 rounded-full transition-colors', s.aiAgent.duplicateDetection ? 'bg-brand-red' : 'bg-gray-300')}
                        role="switch" aria-checked={s.aiAgent.duplicateDetection}
                      >
                        <span className={cn('absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform', s.aiAgent.duplicateDetection && 'translate-x-5')} />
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
