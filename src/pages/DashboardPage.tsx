import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MetricCard } from '@/components/ui/MetricCard';
import { ActivityFeed } from '@/components/ui/ActivityFeed';
import { QuickActions } from '@/components/ui/QuickActions';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CashFlowChart } from '@/components/charts/CashFlowChart';
import { mockMetrics, mockActivity, mockInvoices, mockCashFlowData } from '@/data/mock';
import { formatCurrency, formatDate } from '@/utils';
import { ArrowRight } from 'lucide-react';

export function DashboardPage() {
  const navigate = useNavigate();
  const recentInvoices = mockInvoices.slice(0, 5);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Greeting */}
      <div>
        <h1 className="text-xl font-bold text-content-primary">Good morning, Sarah</h1>
        <p className="text-sm text-content-tertiary mt-0.5">Here's your financial overview for today.</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {mockMetrics.map((metric, i) => (
          <MetricCard key={metric.label} metric={metric} delay={i * 80} />
        ))}
      </div>

      {/* Charts + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <CashFlowChart data={mockCashFlowData} />
        </div>
        <QuickActions />
      </div>

      {/* Activity Feed + Recent Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ActivityFeed events={mockActivity} maxItems={7} />

        <div className="bg-white rounded-lg border border-gray-200 shadow-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-content-primary">Recent Invoices</h3>
            <button
              onClick={() => navigate('/invoices')}
              className="text-xs font-medium text-brand-red hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-gray-50">
            {recentInvoices.map((inv) => (
              <button
                key={inv.id}
                onClick={() => navigate(`/invoices/${inv.id}`)}
                className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50/50 transition-colors text-left"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-content-primary font-mono">{inv.number}</span>
                    <StatusBadge status={inv.status} size="sm" />
                  </div>
                  <p className="text-xs text-content-tertiary mt-0.5">{inv.vendor}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-content-primary font-mono">{formatCurrency(inv.amount)}</p>
                  <p className="text-xs text-content-muted">{formatDate(inv.dueDate)}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
