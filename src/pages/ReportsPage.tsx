import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { CashFlowChart } from '@/components/charts/CashFlowChart';
import { ExpenseDonutChart } from '@/components/charts/ExpenseDonutChart';
import { RevenueBarChart } from '@/components/charts/RevenueBarChart';
import { BudgetComparisonChart } from '@/components/charts/BudgetComparisonChart';
import {
  useCashFlowChart, useExpensesChart, useRevenueChart, useBudgetChart, useReportSummary,
} from '@/hooks/useApi';
import { reportService } from '@/services/reportService';
import { formatDate, formatCurrency, cn } from '@/utils';
import {
  TrendingUp, ArrowRightLeft, Clock, Calendar, Download,
  FileText, Play, Pause, Trash2, Plus, Settings, BarChart3,
  DollarSign, PieChart, ArrowUpRight, Loader2,
} from 'lucide-react';

const reportIcons: Record<string, React.FC<{ className?: string }>> = {
  TrendingUp, ArrowRightLeft, Clock, Calendar,
};

export function ReportsPage() {
  const [activeTab, setActiveTab] = useState<'charts' | 'reports' | 'scheduled'>('charts');

  const { data: summary, isLoading: summaryLoading } = useReportSummary();
  const { data: cashflowData, isLoading: cashflowLoading } = useCashFlowChart();
  const { data: expenseData, isLoading: expenseLoading } = useExpensesChart();
  const { data: revenueData, isLoading: revenueLoading } = useRevenueChart();
  const { data: budgetData, isLoading: budgetLoading } = useBudgetChart();

  // Static report configs (could be fetched from Supabase too)
  const [reports] = useState(() => [
    { id: 'r1', name: 'Profit & Loss', type: 'pl' as const, description: 'Revenue, expenses, and net income summary', icon: 'TrendingUp', lastRun: '2026-02-15T08:00:00Z' },
    { id: 'r2', name: 'Cash Flow Statement', type: 'cashflow' as const, description: 'Operating, investing, and financing activities', icon: 'ArrowRightLeft', lastRun: '2026-02-15T08:00:00Z' },
    { id: 'r3', name: 'AR Aging Report', type: 'ar-aging' as const, description: 'Accounts receivable by aging bucket', icon: 'Clock', lastRun: '2026-02-14T08:00:00Z' },
    { id: 'r4', name: 'AP Aging Report', type: 'ap-aging' as const, description: 'Accounts payable by aging bucket', icon: 'Calendar', lastRun: '2026-02-14T08:00:00Z' },
  ]);

  const [scheduled] = useState(() => [
    { id: 'sr1', name: 'Weekly Cash Flow', type: 'cashflow' as const, frequency: 'weekly' as const, nextRun: '2026-02-24', recipients: ['sarah@llyc.net', 'cfo@llyc.net'], active: true },
    { id: 'sr2', name: 'Monthly P&L', type: 'pl' as const, frequency: 'monthly' as const, nextRun: '2026-03-01', recipients: ['sarah@llyc.net', 'board@llyc.net'], active: true },
    { id: 'sr3', name: 'Daily AR Aging', type: 'ar-aging' as const, frequency: 'daily' as const, nextRun: '2026-02-18', recipients: ['collections@llyc.net'], active: false },
  ]);

  const metricCards = summary ? [
    { label: 'Total Revenue', value: formatCurrency(summary.totalRevenue), change: '+12.4%', icon: DollarSign, color: 'text-success' },
    { label: 'Total Expenses', value: formatCurrency(summary.totalExpenses), change: '-3.2%', icon: ArrowUpRight, color: 'text-success' },
    { label: 'Net Income', value: formatCurrency(summary.netIncome), change: '+28.7%', icon: TrendingUp, color: 'text-success' },
    { label: 'Profit Margin', value: summary.profitMargin, change: '+4.1%', icon: PieChart, color: 'text-success' },
  ] : [];

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Metric summary */}
      {summaryLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {metricCards.map((m) => (
            <div key={m.label} className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-content-tertiary font-medium">{m.label}</p>
                <m.icon className="w-4 h-4 text-content-muted" />
              </div>
              <p className="text-xl font-bold text-content-primary font-mono">{m.value}</p>
              <p className={cn('text-xs font-medium mt-1', m.color)}>{m.change} vs last period</p>
            </div>
          ))}
        </div>
      )}

      {/* Tab navigation */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-card">
        <div className="flex border-b border-gray-100 px-4">
          {[
            { key: 'charts' as const, label: 'Interactive Charts', icon: BarChart3 },
            { key: 'reports' as const, label: 'Report Library', icon: FileText },
            { key: 'scheduled' as const, label: 'Scheduled Reports', icon: Clock },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all -mb-px',
                activeTab === tab.key
                  ? 'text-brand-red border-brand-red'
                  : 'text-content-tertiary border-transparent hover:text-content-secondary'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-4">
          {activeTab === 'charts' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-content-primary">Financial Analytics</h3>
                  <p className="text-xs text-content-tertiary mt-0.5">Live data from Supabase</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />}>
                    Export PDF
                  </Button>
                  <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />}>
                    Export CSV
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {cashflowLoading ? <Skeleton className="h-72 rounded-lg" /> : <CashFlowChart data={cashflowData || []} />}
                {expenseLoading ? <Skeleton className="h-72 rounded-lg" /> : <ExpenseDonutChart data={expenseData || []} />}
                {revenueLoading ? <Skeleton className="h-72 rounded-lg" /> : <RevenueBarChart data={revenueData || []} />}
                {budgetLoading ? <Skeleton className="h-72 rounded-lg" /> : <BudgetComparisonChart data={budgetData || []} />}
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="animate-fadeIn">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-content-primary">Pre-Built Reports</h3>
                <Button variant="outline" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
                  Custom Report
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reports.map((report) => {
                  const Icon = reportIcons[report.icon] || FileText;
                  return (
                    <div
                      key={report.id}
                      className="group bg-white border border-gray-200 rounded-lg p-5 hover:shadow-card-hover hover:border-gray-300 transition-all cursor-pointer"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-lg bg-navy-700/5 flex items-center justify-center flex-shrink-0 group-hover:bg-navy-700/10 transition-colors">
                          <Icon className="w-5 h-5 text-navy-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-content-primary group-hover:text-brand-red transition-colors">
                            {report.name}
                          </h4>
                          <p className="text-xs text-content-tertiary mt-0.5">{report.description}</p>
                          {report.lastRun && (
                            <p className="text-xs text-content-muted mt-2">
                              Last generated: {formatDate(report.lastRun)}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" className="flex-1" icon={<Play className="w-3 h-3" />}>
                          Generate
                        </Button>
                        <Button variant="ghost" size="sm" icon={<Download className="w-3 h-3" />}>
                          Last
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'scheduled' && (
            <div className="animate-fadeIn">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-content-primary">Scheduled Deliveries</h3>
                <Button size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
                  Schedule Report
                </Button>
              </div>
              <div className="space-y-3">
                {scheduled.map((sr) => (
                  <div
                    key={sr.id}
                    className={cn(
                      'flex items-center gap-4 p-4 border rounded-lg transition-all',
                      sr.active ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-70'
                    )}
                  >
                    <div className={cn(
                      'w-3 h-3 rounded-full flex-shrink-0',
                      sr.active ? 'bg-success animate-pulseDot' : 'bg-gray-300'
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-content-primary">{sr.name}</p>
                      <p className="text-xs text-content-tertiary mt-0.5">
                        {sr.frequency.charAt(0).toUpperCase() + sr.frequency.slice(1)} • Next: {formatDate(sr.nextRun)}
                      </p>
                      <p className="text-xs text-content-muted mt-0.5">
                        To: {sr.recipients.join(', ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 rounded-md hover:bg-gray-100 text-content-muted transition-colors" aria-label={sr.active ? 'Pause' : 'Resume'}>
                        {sr.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-gray-100 text-content-muted transition-colors" aria-label="Settings">
                        <Settings className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-red-50 text-content-muted hover:text-danger transition-colors" aria-label="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
