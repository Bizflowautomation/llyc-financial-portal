import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MetricCard } from '@/components/ui/MetricCard';
import { ActivityFeed } from '@/components/ui/ActivityFeed';
import { QuickActions } from '@/components/ui/QuickActions';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CashFlowChart } from '@/components/charts/CashFlowChart';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/store/authStore';
import { useDashboardMetrics, useDashboardActivity, useDashboardCashflow, useInvoices } from '@/hooks/useApi';
import { formatCurrency, formatDate } from '@/utils';
import { ArrowRight, DollarSign, Clock, CreditCard, Calendar, TrendingUp } from 'lucide-react';
import type { MetricData } from '@/types';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { data: metrics, isLoading: metricsLoading } = useDashboardMetrics();
  const { data: activity, isLoading: activityLoading } = useDashboardActivity();
  const { data: cashflow, isLoading: cashflowLoading } = useDashboardCashflow();
  const { data: invoices, isLoading: invoicesLoading } = useInvoices();

  const recentInvoices = (invoices || []).slice(0, 5);
  const firstName = user?.name?.split(' ')[0] || 'User';

  // Build metric cards from Supabase data
  const metricCards: MetricData[] = metrics
    ? [
        { label: 'Outstanding Balance', value: formatCurrency(metrics.outstandingBalance), change: -5.2, changeLabel: 'vs last month', icon: 'DollarSign', color: 'blue' },
        { label: 'Pending Approvals', value: String(metrics.pendingApprovals), change: 0, changeLabel: 'awaiting review', icon: 'Clock', color: 'yellow' },
        { label: 'Recent Payments', value: formatCurrency(metrics.recentPayments), change: 8.3, changeLabel: 'this month', icon: 'CreditCard', color: 'green' },
        { label: 'Next Due', value: metrics.nextDue !== 'N/A' ? formatDate(metrics.nextDue) : 'N/A', change: 0, changeLabel: '', icon: 'Calendar', color: 'red' },
        { label: 'Cash Flow', value: `+${formatCurrency(metrics.cashFlowStatus)}`, change: 15.7, changeLabel: 'positive trend', icon: 'TrendingUp', color: 'purple' },
      ]
    : [];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Greeting */}
      <div>
        <h1 className="text-xl font-bold text-content-primary">Good morning, {firstName}</h1>
        <p className="text-sm text-content-tertiary mt-0.5">Here's your financial overview for today.</p>
      </div>

      {/* Metric cards */}
      {metricsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {metricCards.map((metric, i) => (
            <MetricCard key={metric.label} metric={metric} delay={i * 80} />
          ))}
        </div>
      )}

      {/* Charts + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          {cashflowLoading ? (
            <Skeleton className="h-72 rounded-lg" />
          ) : (
            <CashFlowChart data={cashflow || []} />
          )}
        </div>
        <QuickActions />
      </div>

      {/* Activity Feed + Recent Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {activityLoading ? (
          <Skeleton className="h-80 rounded-lg" />
        ) : (
          <ActivityFeed events={activity || []} maxItems={7} />
        )}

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
          {invoicesLoading ? (
            <div className="p-4 space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14 rounded" />
              ))}
            </div>
          ) : (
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
              {recentInvoices.length === 0 && (
                <div className="px-5 py-8 text-center text-sm text-content-muted">
                  No invoices yet. Create your first invoice to get started.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
