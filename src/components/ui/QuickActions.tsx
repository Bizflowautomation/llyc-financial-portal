import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Upload, BarChart3, FileText, Sparkles, Send } from 'lucide-react';

const actions = [
  { label: 'New Invoice', icon: Plus, color: 'bg-brand-red text-white', path: '/invoices' },
  { label: 'Upload Doc', icon: Upload, color: 'bg-navy-700 text-white', path: '/documents' },
  { label: 'Run Report', icon: BarChart3, color: 'bg-emerald-600 text-white', path: '/reports' },
  { label: 'View Pending', icon: FileText, color: 'bg-amber-500 text-white', path: '/invoices' },
  { label: 'AI Insights', icon: Sparkles, color: 'bg-purple-600 text-white', path: '/documents' },
  { label: 'Send Payment', icon: Send, color: 'bg-blue-600 text-white', path: '/invoices' },
];

export function QuickActions() {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-card">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-content-primary">Quick Actions</h3>
      </div>
      <div className="grid grid-cols-3 gap-3 p-4">
        {actions.map((action) => (
          <button
            key={action.label}
            onClick={() => navigate(action.path)}
            className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-gray-50 transition-all duration-200 group"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${action.color} group-hover:scale-105 transition-transform`}>
              <action.icon className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-content-secondary text-center">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
