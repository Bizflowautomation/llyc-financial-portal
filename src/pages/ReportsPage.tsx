import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { CashFlowChart } from '@/components/charts/CashFlowChart';
import { ExpenseDonutChart } from '@/components/charts/ExpenseDonutChart';
import { RevenueBarChart } from '@/components/charts/RevenueBarChart';
import { BudgetComparisonChart } from '@/components/charts/BudgetComparisonChart';
import {
  useCashFlowChart, useExpensesChart, useRevenueChart, useBudgetChart, useReportSummary, useVendors,
} from '@/hooks/useApi';
import { reportService } from '@/services/reportService';
import { formatDate, formatCurrency, cn } from '@/utils';
import type { ReportType } from '@/types';
import {
  TrendingUp, ArrowRightLeft, Clock, Calendar, Download,
  FileText, Play, Pause, Trash2, Plus, Settings, BarChart3,
  DollarSign, PieChart, ArrowUpRight, Loader2, CheckCircle,
  AlertCircle, X, Eye, Mail, Edit3, CalendarPlus,
} from 'lucide-react';

const reportIcons: Record<string, React.FC<{ className?: string }>> = {
  TrendingUp, ArrowRightLeft, Clock, Calendar,
};

// ── CSV helper ──
function downloadCSV(rows: Record<string, any>[], filename: string) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers.map((h) => {
        const val = row[h];
        const str = String(val ?? '');
        return str.includes(',') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      }).join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadJSON(data: any, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Types ──
interface GeneratedReport {
  id: string;
  type: ReportType | 'custom';
  name: string;
  generatedAt: string;
  data: any;
}

interface ScheduledItem {
  id: string;
  name: string;
  type: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextRun: string;
  recipients: string[];
  active: boolean;
}

// ── Initial scheduled reports ──
const INITIAL_SCHEDULED: ScheduledItem[] = [
  { id: 'sr1', name: 'Weekly Cash Flow', type: 'cashflow', frequency: 'weekly', nextRun: '2026-02-24', recipients: ['sarah@llyc.net', 'cfo@llyc.net'], active: true },
  { id: 'sr2', name: 'Monthly P&L', type: 'pl', frequency: 'monthly', nextRun: '2026-03-01', recipients: ['sarah@llyc.net', 'board@llyc.net'], active: true },
  { id: 'sr3', name: 'Daily AR Aging', type: 'ar-aging', frequency: 'daily', nextRun: '2026-02-18', recipients: ['collections@llyc.net'], active: false },
];

export function ReportsPage() {
  const [activeTab, setActiveTab] = useState<'charts' | 'reports' | 'scheduled'>('charts');

  const { data: summary, isLoading: summaryLoading } = useReportSummary();
  const { data: cashflowData, isLoading: cashflowLoading } = useCashFlowChart();
  const { data: expenseData, isLoading: expenseLoading } = useExpensesChart();
  const { data: revenueData, isLoading: revenueLoading } = useRevenueChart();
  const { data: budgetData, isLoading: budgetLoading } = useBudgetChart();
  const { data: vendors = [] } = useVendors();

  // Report generation state
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [generatedReports, setGeneratedReports] = useState<GeneratedReport[]>([]);
  const [previewReport, setPreviewReport] = useState<GeneratedReport | null>(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Scheduled reports state (mutable)
  const [scheduledReports, setScheduledReports] = useState<ScheduledItem[]>(INITIAL_SCHEDULED);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduledItem | null>(null);
  const [scheduleForm, setScheduleForm] = useState({
    name: '',
    type: 'pl' as string,
    frequency: 'weekly' as 'daily' | 'weekly' | 'monthly',
    recipients: '',
  });

  // Custom report form state
  const [customForm, setCustomForm] = useState({
    name: '',
    dateFrom: '',
    dateTo: '',
    statuses: [] as string[],
    selectedVendors: [] as string[],
    includeLineItems: false,
    groupBy: 'vendor' as 'vendor' | 'status' | 'month' | 'category',
  });
  const [customGenerating, setCustomGenerating] = useState(false);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Static report configs
  const reports = [
    { id: 'r1', name: 'Profit & Loss', type: 'pl' as ReportType, description: 'Revenue, expenses, and net income summary', icon: 'TrendingUp' },
    { id: 'r2', name: 'Cash Flow Statement', type: 'cashflow' as ReportType, description: 'Operating, investing, and financing activities', icon: 'ArrowRightLeft' },
    { id: 'r3', name: 'AR Aging Report', type: 'ar-aging' as ReportType, description: 'Accounts receivable by aging bucket', icon: 'Clock' },
    { id: 'r4', name: 'AP Aging Report', type: 'ap-aging' as ReportType, description: 'Accounts payable by aging bucket', icon: 'Calendar' },
  ];

  // ── Generate report handler ──
  const handleGenerate = async (reportId: string, type: ReportType, name: string) => {
    setGeneratingId(reportId);
    try {
      let data: any;
      switch (type) {
        case 'pl':
          data = await reportService.generatePL();
          break;
        case 'cashflow':
          data = await reportService.generateCashFlow();
          break;
        case 'ar-aging':
          data = await reportService.generateARAging();
          break;
        case 'ap-aging':
          data = await reportService.generateAPAging();
          break;
      }

      const generated: GeneratedReport = {
        id: `gen-${Date.now()}`,
        type,
        name,
        generatedAt: new Date().toISOString(),
        data,
      };

      setGeneratedReports((prev) => {
        const existing = prev.findIndex(r => r.type === type);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = generated;
          return updated;
        }
        return [...prev, generated];
      });

      setPreviewReport(generated);
      showToast(`${name} generated successfully!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to generate report', 'error');
    }
    setGeneratingId(null);
  };

  // ── Download last generated ──
  const handleDownloadLast = (type: ReportType, name: string) => {
    const report = generatedReports.find(r => r.type === type);
    if (!report) {
      showToast(`No ${name} has been generated yet. Click "Generate" first.`, 'error');
      return;
    }
    if (report.data.rows && report.data.rows.length > 0) {
      downloadCSV(report.data.rows, `${name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    } else {
      downloadJSON(report.data, `${name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`);
    }
    showToast(`${name} downloaded!`, 'success');
  };

  // ── Custom report generation ──
  const handleCustomGenerate = async () => {
    if (!customForm.name.trim()) {
      showToast('Please enter a report name', 'error');
      return;
    }
    setCustomGenerating(true);
    try {
      const data = await reportService.generateCustom({
        name: customForm.name,
        dateFrom: customForm.dateFrom || undefined,
        dateTo: customForm.dateTo || undefined,
        statuses: customForm.statuses,
        vendors: customForm.selectedVendors,
        includeLineItems: customForm.includeLineItems,
        groupBy: customForm.groupBy,
      });

      const generated: GeneratedReport = {
        id: `custom-${Date.now()}`,
        type: 'custom',
        name: customForm.name,
        generatedAt: new Date().toISOString(),
        data,
      };

      setGeneratedReports((prev) => [...prev, generated]);
      setShowCustomModal(false);
      setPreviewReport(generated);
      showToast(`"${customForm.name}" generated successfully!`, 'success');
      setCustomForm({ name: '', dateFrom: '', dateTo: '', statuses: [], selectedVendors: [], includeLineItems: false, groupBy: 'vendor' });
    } catch (err: any) {
      showToast(err.message || 'Failed to generate custom report', 'error');
    }
    setCustomGenerating(false);
  };

  // ── Chart export handlers ──
  const handleExportChartCSV = () => {
    const allData: Record<string, any>[] = [];
    // Combine all chart data into rows
    (cashflowData || []).forEach((d: any) => {
      allData.push({ Chart: 'Cash Flow', Period: d.name, Inflow: d.inflow, Outflow: d.outflow });
    });
    (revenueData || []).forEach((d: any) => {
      allData.push({ Chart: 'Revenue', Period: d.name, Revenue: d.revenue, Target: d.target });
    });
    (expenseData || []).forEach((d: any) => {
      allData.push({ Chart: 'Expenses', Category: d.name, Percentage: d.value });
    });
    (budgetData || []).forEach((d: any) => {
      allData.push({ Chart: 'Budget', Department: d.name, Budget: d.budget, Actual: d.actual });
    });
    if (allData.length === 0) {
      showToast('No chart data to export', 'error');
      return;
    }
    downloadCSV(allData, `Financial_Analytics_${new Date().toISOString().split('T')[0]}.csv`);
    showToast('Chart data exported as CSV!', 'success');
  };

  const handleExportChartPDF = () => {
    // Generate an HTML report and open in a new tab for printing
    const html = `
<!DOCTYPE html>
<html><head><title>LLYC Financial Analytics</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; color: #333; }
  h1 { color: #1a1a2e; border-bottom: 2px solid #e53e3e; padding-bottom: 8px; }
  h2 { color: #1a1a2e; margin-top: 30px; }
  table { width: 100%; border-collapse: collapse; margin: 15px 0; }
  th { background: #f7f7f8; text-align: left; padding: 8px 12px; font-size: 12px; text-transform: uppercase; color: #666; border-bottom: 2px solid #ddd; }
  td { padding: 8px 12px; border-bottom: 1px solid #eee; font-size: 13px; }
  .summary { display: flex; gap: 20px; margin: 20px 0; }
  .metric { background: #f7f7f8; border-radius: 8px; padding: 16px; flex: 1; }
  .metric-label { font-size: 11px; color: #888; text-transform: uppercase; }
  .metric-value { font-size: 22px; font-weight: bold; margin-top: 4px; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 11px; color: #999; }
  @media print { body { margin: 20px; } }
</style></head><body>
<h1>LLYC Financial Analytics Report</h1>
<p style="color:#888;">Generated: ${new Date().toLocaleString()}</p>
${summary ? `
<div class="summary">
  <div class="metric"><div class="metric-label">Total Revenue</div><div class="metric-value">${formatCurrency(summary.totalRevenue)}</div></div>
  <div class="metric"><div class="metric-label">Total Expenses</div><div class="metric-value">${formatCurrency(summary.totalExpenses)}</div></div>
  <div class="metric"><div class="metric-label">Net Income</div><div class="metric-value">${formatCurrency(summary.netIncome)}</div></div>
  <div class="metric"><div class="metric-label">Profit Margin</div><div class="metric-value">${summary.profitMargin}</div></div>
</div>` : ''}
<h2>Cash Flow (Last 6 Months)</h2>
<table><thead><tr><th>Month</th><th>Inflow</th><th>Outflow</th><th>Net</th></tr></thead><tbody>
${(cashflowData || []).map((d: any) => `<tr><td>${d.name}</td><td>${formatCurrency(d.inflow)}</td><td>${formatCurrency(d.outflow)}</td><td>${formatCurrency(d.inflow - d.outflow)}</td></tr>`).join('')}
</tbody></table>
<h2>Revenue vs Target</h2>
<table><thead><tr><th>Month</th><th>Revenue</th><th>Target</th><th>Variance</th></tr></thead><tbody>
${(revenueData || []).map((d: any) => `<tr><td>${d.name}</td><td>${formatCurrency(d.revenue)}</td><td>${formatCurrency(d.target)}</td><td style="color:${d.revenue >= d.target ? 'green' : 'red'}">${formatCurrency(d.revenue - d.target)}</td></tr>`).join('')}
</tbody></table>
<h2>Expense Breakdown</h2>
<table><thead><tr><th>Category</th><th>Percentage</th></tr></thead><tbody>
${(expenseData || []).map((d: any) => `<tr><td>${d.name}</td><td>${d.value}%</td></tr>`).join('')}
</tbody></table>
<h2>Budget vs Actual</h2>
<table><thead><tr><th>Department</th><th>Budget</th><th>Actual</th><th>Variance</th></tr></thead><tbody>
${(budgetData || []).map((d: any) => `<tr><td>${d.name}</td><td>${formatCurrency(d.budget)}</td><td>${formatCurrency(d.actual)}</td><td style="color:${d.actual <= d.budget ? 'green' : 'red'}">${formatCurrency(d.budget - d.actual)}</td></tr>`).join('')}
</tbody></table>
<div class="footer">LLYC Client Portal • Confidential • ${new Date().toLocaleDateString()}</div>
</body></html>`;
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 500);
    }
    showToast('PDF report opened for printing!', 'success');
  };

  // ── Scheduled report handlers ──
  const handleToggleSchedule = (id: string) => {
    setScheduledReports(prev => prev.map(sr =>
      sr.id === id ? { ...sr, active: !sr.active } : sr
    ));
    const item = scheduledReports.find(sr => sr.id === id);
    showToast(`${item?.name} ${item?.active ? 'paused' : 'resumed'}`, 'success');
  };

  const handleDeleteSchedule = (id: string) => {
    const item = scheduledReports.find(sr => sr.id === id);
    setScheduledReports(prev => prev.filter(sr => sr.id !== id));
    showToast(`"${item?.name}" deleted`, 'success');
  };

  const handleEditSchedule = (sr: ScheduledItem) => {
    setEditingSchedule(sr);
    setScheduleForm({
      name: sr.name,
      type: sr.type,
      frequency: sr.frequency,
      recipients: sr.recipients.join(', '),
    });
    setShowScheduleModal(true);
  };

  const handleOpenNewSchedule = () => {
    setEditingSchedule(null);
    setScheduleForm({ name: '', type: 'pl', frequency: 'weekly', recipients: '' });
    setShowScheduleModal(true);
  };

  const computeNextRun = (frequency: 'daily' | 'weekly' | 'monthly'): string => {
    const d = new Date();
    if (frequency === 'daily') d.setDate(d.getDate() + 1);
    else if (frequency === 'weekly') d.setDate(d.getDate() + 7);
    else d.setMonth(d.getMonth() + 1);
    return d.toISOString().split('T')[0];
  };

  const handleSaveSchedule = () => {
    if (!scheduleForm.name.trim()) {
      showToast('Please enter a schedule name', 'error');
      return;
    }
    if (!scheduleForm.recipients.trim()) {
      showToast('Please enter at least one recipient email', 'error');
      return;
    }
    const recipients = scheduleForm.recipients.split(',').map(r => r.trim()).filter(Boolean);

    if (editingSchedule) {
      // Update existing
      setScheduledReports(prev => prev.map(sr =>
        sr.id === editingSchedule.id
          ? { ...sr, name: scheduleForm.name, type: scheduleForm.type, frequency: scheduleForm.frequency, recipients, nextRun: computeNextRun(scheduleForm.frequency) }
          : sr
      ));
      showToast(`"${scheduleForm.name}" updated`, 'success');
    } else {
      // Create new
      const newSr: ScheduledItem = {
        id: `sr-${Date.now()}`,
        name: scheduleForm.name,
        type: scheduleForm.type,
        frequency: scheduleForm.frequency,
        nextRun: computeNextRun(scheduleForm.frequency),
        recipients,
        active: true,
      };
      setScheduledReports(prev => [...prev, newSr]);
      showToast(`"${scheduleForm.name}" scheduled!`, 'success');
    }
    setShowScheduleModal(false);
  };

  const toggleStatus = (status: string) => {
    setCustomForm((f) => ({
      ...f,
      statuses: f.statuses.includes(status) ? f.statuses.filter(s => s !== status) : [...f.statuses, status],
    }));
  };

  const toggleVendor = (vendorId: string) => {
    setCustomForm((f) => ({
      ...f,
      selectedVendors: f.selectedVendors.includes(vendorId) ? f.selectedVendors.filter(v => v !== vendorId) : [...f.selectedVendors, vendorId],
    }));
  };

  const metricCards = summary ? [
    { label: 'Total Revenue', value: formatCurrency(summary.totalRevenue), change: '+12.4%', icon: DollarSign, color: 'text-success' },
    { label: 'Total Expenses', value: formatCurrency(summary.totalExpenses), change: '-3.2%', icon: ArrowUpRight, color: 'text-success' },
    { label: 'Net Income', value: formatCurrency(summary.netIncome), change: '+28.7%', icon: TrendingUp, color: 'text-success' },
    { label: 'Profit Margin', value: summary.profitMargin, change: '+4.1%', icon: PieChart, color: 'text-success' },
  ] : [];

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Toast */}
      {toast && (
        <div className={cn(
          'fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-elevated flex items-center gap-2 animate-slideIn',
          toast.type === 'success' ? 'bg-success text-white' : 'bg-danger text-white'
        )}>
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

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
          {/* ═══ Charts tab ═══ */}
          {activeTab === 'charts' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-content-primary">Financial Analytics</h3>
                  <p className="text-xs text-content-tertiary mt-0.5">Interactive charts with live data</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />} onClick={handleExportChartPDF}>
                    Export PDF
                  </Button>
                  <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />} onClick={handleExportChartCSV}>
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

          {/* ═══ Report Library tab ═══ */}
          {activeTab === 'reports' && (
            <div className="animate-fadeIn">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-content-primary">Pre-Built Reports</h3>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => setShowCustomModal(true)}
                >
                  Custom Report
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reports.map((report) => {
                  const Icon = reportIcons[report.icon] || FileText;
                  const isGenerating = generatingId === report.id;
                  const lastGenerated = generatedReports.find(r => r.type === report.type);
                  return (
                    <div
                      key={report.id}
                      className="group bg-white border border-gray-200 rounded-lg p-5 hover:shadow-card-hover hover:border-gray-300 transition-all"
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
                          {lastGenerated ? (
                            <p className="text-xs text-success mt-2 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              Generated: {formatDate(lastGenerated.generatedAt)} ({lastGenerated.data.rows?.length || 0} rows)
                            </p>
                          ) : (
                            <p className="text-xs text-content-muted mt-2">Not yet generated</p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          icon={isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                          onClick={() => handleGenerate(report.id, report.type, report.name)}
                          disabled={isGenerating}
                        >
                          {isGenerating ? 'Generating...' : 'Generate'}
                        </Button>
                        {lastGenerated && (
                          <Button variant="ghost" size="sm" icon={<Eye className="w-3 h-3" />} onClick={() => setPreviewReport(lastGenerated)}>
                            View
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Download className="w-3 h-3" />}
                          onClick={() => handleDownloadLast(report.type, report.name)}
                          disabled={!lastGenerated}
                        >
                          CSV
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Custom reports list */}
              {generatedReports.filter(r => r.type === 'custom').length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-content-primary mb-3">Custom Reports</h4>
                  <div className="space-y-2">
                    {generatedReports.filter(r => r.type === 'custom').map((report) => (
                      <div key={report.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <FileText className="w-4 h-4 text-content-tertiary flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-content-primary truncate">{report.name}</p>
                          <p className="text-xs text-content-muted">{formatDate(report.generatedAt)} &bull; {report.data.rows?.length || 0} rows</p>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => setPreviewReport(report)} className="p-1.5 rounded-md hover:bg-gray-200 text-content-muted transition-colors" aria-label="Preview">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (report.data.rows?.length > 0) downloadCSV(report.data.rows, `${report.name.replace(/\s+/g, '_')}.csv`);
                              else downloadJSON(report.data, `${report.name.replace(/\s+/g, '_')}.json`);
                              showToast('Downloaded!', 'success');
                            }}
                            className="p-1.5 rounded-md hover:bg-gray-200 text-content-muted transition-colors"
                            aria-label="Download"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setGeneratedReports(prev => prev.filter(r => r.id !== report.id))} className="p-1.5 rounded-md hover:bg-red-50 text-content-muted hover:text-danger transition-colors" aria-label="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══ Scheduled Reports tab ═══ */}
          {activeTab === 'scheduled' && (
            <div className="animate-fadeIn">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-content-primary">Scheduled Deliveries</h3>
                <Button size="sm" icon={<Plus className="w-3.5 h-3.5" />} onClick={handleOpenNewSchedule}>
                  Schedule Report
                </Button>
              </div>

              {scheduledReports.length === 0 ? (
                <div className="text-center py-12">
                  <CalendarPlus className="w-10 h-10 text-content-muted mx-auto mb-3" />
                  <p className="text-sm font-medium text-content-secondary">No scheduled reports</p>
                  <p className="text-xs text-content-muted mt-1">Click "Schedule Report" to set up automatic deliveries.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {scheduledReports.map((sr) => (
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
                          {sr.frequency.charAt(0).toUpperCase() + sr.frequency.slice(1)} &bull; Next: {formatDate(sr.nextRun)}
                        </p>
                        <p className="text-xs text-content-muted mt-0.5 flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {sr.recipients.join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggleSchedule(sr.id)}
                          className="p-1.5 rounded-md hover:bg-gray-100 text-content-muted transition-colors"
                          aria-label={sr.active ? 'Pause' : 'Resume'}
                          title={sr.active ? 'Pause schedule' : 'Resume schedule'}
                        >
                          {sr.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleEditSchedule(sr)}
                          className="p-1.5 rounded-md hover:bg-gray-100 text-content-muted transition-colors"
                          aria-label="Edit"
                          title="Edit schedule"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSchedule(sr.id)}
                          className="p-1.5 rounded-md hover:bg-red-50 text-content-muted hover:text-danger transition-colors"
                          aria-label="Delete"
                          title="Delete schedule"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ═══ Report Preview Modal ═══ */}
      <Modal
        isOpen={!!previewReport}
        onClose={() => setPreviewReport(null)}
        title={previewReport?.data?.title || previewReport?.name || 'Report'}
        size="xl"
      >
        {previewReport && (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-content-muted">Generated: {formatDate(previewReport.generatedAt)}</p>
                  {previewReport.data.period && (
                    <p className="text-xs text-content-muted">Period: {previewReport.data.period.from} — {previewReport.data.period.to}</p>
                  )}
                  {previewReport.data.dataSource && (
                    <p className="text-xs mt-1">
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium',
                        previewReport.data.dataSource === 'Demo data' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                      )}>
                        {previewReport.data.dataSource === 'Demo data' ? 'Sample Data' : 'Live Data'}
                      </span>
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" icon={<Download className="w-3 h-3" />}
                    onClick={() => {
                      if (previewReport.data.rows?.length > 0) downloadCSV(previewReport.data.rows, `${previewReport.name.replace(/\s+/g, '_')}.csv`);
                      else downloadJSON(previewReport.data, `${previewReport.name.replace(/\s+/g, '_')}.json`);
                      showToast('Downloaded!', 'success');
                    }}
                  >
                    Download CSV
                  </Button>
                  <Button variant="ghost" size="sm" icon={<Download className="w-3 h-3" />}
                    onClick={() => { downloadJSON(previewReport.data, `${previewReport.name.replace(/\s+/g, '_')}.json`); showToast('Downloaded!', 'success'); }}
                  >
                    JSON
                  </Button>
                </div>
              </div>

              {previewReport.data.summary && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.entries(previewReport.data.summary)
                    .filter(([key]) => key !== 'buckets' && key !== 'groups' && key !== 'groupedBy')
                    .map(([key, value]) => (
                      <div key={key} className="bg-white rounded-lg border border-gray-200 p-3">
                        <p className="text-xs text-content-tertiary capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                        <p className="text-sm font-bold text-content-primary font-mono mt-0.5">
                          {typeof value === 'number' ? formatCurrency(value) : String(value)}
                        </p>
                      </div>
                    ))}
                </div>
              )}

              {previewReport.data.summary?.buckets && (
                <div className="mt-3">
                  <p className="text-xs font-semibold text-content-tertiary uppercase mb-2">Aging Buckets</p>
                  <div className="grid grid-cols-5 gap-2">
                    {Object.entries(previewReport.data.summary.buckets).map(([bucket, amount]) => (
                      <div key={bucket} className="bg-white rounded-lg border border-gray-200 p-2 text-center">
                        <p className="text-[10px] text-content-tertiary">{bucket}</p>
                        <p className="text-xs font-bold text-content-primary font-mono">{formatCurrency(amount as number)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {previewReport.data.summary?.groups && (
                <div className="mt-3">
                  <p className="text-xs font-semibold text-content-tertiary uppercase mb-2">Grouped by {previewReport.data.summary.groupedBy}</p>
                  <div className="space-y-1">
                    {previewReport.data.summary.groups.map((g: any) => (
                      <div key={g.name} className="flex items-center justify-between bg-white rounded px-3 py-1.5 border border-gray-100">
                        <span className="text-xs font-medium text-content-primary">{g.name}</span>
                        <span className="text-xs font-mono text-content-secondary">{g.count} items &bull; {formatCurrency(g.total)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {previewReport.data.rows && previewReport.data.rows.length > 0 && (
              <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      {Object.keys(previewReport.data.rows[0]).map((header) => (
                        <th key={header} className="px-3 py-2 text-left text-xs font-semibold text-content-tertiary uppercase whitespace-nowrap">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {previewReport.data.rows.slice(0, 50).map((row: any, i: number) => (
                      <tr key={i} className="hover:bg-gray-50/50">
                        {Object.values(row).map((val: any, j: number) => (
                          <td key={j} className="px-3 py-2 text-xs text-content-secondary whitespace-nowrap font-mono">
                            {typeof val === 'number' ? (val > 100 ? formatCurrency(val) : val) : String(val ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {previewReport.data.rows.length > 50 && (
                  <div className="px-3 py-2 text-xs text-content-muted bg-gray-50 border-t border-gray-200">
                    Showing 50 of {previewReport.data.rows.length} rows. Download CSV for full data.
                  </div>
                )}
              </div>
            )}

            {(!previewReport.data.rows || previewReport.data.rows.length === 0) && (
              <div className="text-center py-8">
                <FileText className="w-8 h-8 text-content-muted mx-auto mb-2" />
                <p className="text-sm text-content-muted">No data rows found for this report.</p>
                <p className="text-xs text-content-muted mt-1">Try adjusting the filters or date range.</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ═══ Custom Report Modal ═══ */}
      <Modal isOpen={showCustomModal} onClose={() => setShowCustomModal(false)} title="Create Custom Report" size="lg">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-content-primary mb-1.5">Report Name <span className="text-red-500">*</span></label>
            <input type="text" value={customForm.name} onChange={(e) => setCustomForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Q1 2026 Vendor Summary"
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-content-primary mb-1.5">From Date</label>
              <input type="date" value={customForm.dateFrom} onChange={(e) => setCustomForm(f => ({ ...f, dateFrom: e.target.value }))}
                className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red" />
            </div>
            <div>
              <label className="block text-sm font-medium text-content-primary mb-1.5">To Date</label>
              <input type="date" value={customForm.dateTo} onChange={(e) => setCustomForm(f => ({ ...f, dateTo: e.target.value }))}
                className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-content-primary mb-2">Filter by Status</label>
            <div className="flex flex-wrap gap-2">
              {['draft', 'pending', 'approved', 'paid', 'overdue', 'disputed'].map((status) => (
                <button key={status} type="button" onClick={() => toggleStatus(status)}
                  className={cn('px-3 py-1.5 text-xs font-medium rounded-full border transition-all capitalize',
                    customForm.statuses.includes(status) ? 'bg-navy-700 text-white border-navy-700' : 'bg-white text-content-secondary border-gray-200 hover:border-gray-400'
                  )}>{status}</button>
              ))}
            </div>
            <p className="text-xs text-content-muted mt-1">Leave empty for all statuses</p>
          </div>
          {vendors.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-content-primary mb-2">Filter by Vendor</label>
              <div className="flex flex-wrap gap-2">
                {vendors.map((v: any) => (
                  <button key={v.id} type="button" onClick={() => toggleVendor(v.id)}
                    className={cn('px-3 py-1.5 text-xs font-medium rounded-full border transition-all',
                      customForm.selectedVendors.includes(v.id) ? 'bg-navy-700 text-white border-navy-700' : 'bg-white text-content-secondary border-gray-200 hover:border-gray-400'
                    )}>{v.name}</button>
                ))}
              </div>
              <p className="text-xs text-content-muted mt-1">Leave empty for all vendors</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-content-primary mb-1.5">Group By</label>
            <select value={customForm.groupBy} onChange={(e) => setCustomForm(f => ({ ...f, groupBy: e.target.value as any }))}
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red">
              <option value="vendor">Vendor</option>
              <option value="status">Status</option>
              <option value="month">Month</option>
              <option value="category">Category (Tag)</option>
            </select>
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={customForm.includeLineItems} onChange={(e) => setCustomForm(f => ({ ...f, includeLineItems: e.target.checked }))}
              className="w-4 h-4 rounded border-gray-300 text-brand-red focus:ring-brand-red/20" />
            <div>
              <span className="text-sm font-medium text-content-primary">Include Line Items</span>
              <p className="text-xs text-content-muted">Add invoice line item details to each row</p>
            </div>
          </label>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
            <Button variant="outline" onClick={() => setShowCustomModal(false)}>Cancel</Button>
            <Button onClick={handleCustomGenerate} loading={customGenerating} icon={!customGenerating ? <Play className="w-3.5 h-3.5" /> : undefined}>
              Generate Report
            </Button>
          </div>
        </div>
      </Modal>

      {/* ═══ Schedule Report Modal ═══ */}
      <Modal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        title={editingSchedule ? 'Edit Scheduled Report' : 'Schedule New Report'}
        size="md"
      >
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-content-primary mb-1.5">Schedule Name <span className="text-red-500">*</span></label>
            <input type="text" value={scheduleForm.name} onChange={(e) => setScheduleForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Weekly Cash Flow"
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-content-primary mb-1.5">Report Type</label>
            <select value={scheduleForm.type} onChange={(e) => setScheduleForm(f => ({ ...f, type: e.target.value }))}
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red">
              <option value="pl">Profit & Loss</option>
              <option value="cashflow">Cash Flow Statement</option>
              <option value="ar-aging">AR Aging Report</option>
              <option value="ap-aging">AP Aging Report</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-content-primary mb-1.5">Frequency</label>
            <div className="grid grid-cols-3 gap-2">
              {(['daily', 'weekly', 'monthly'] as const).map((freq) => (
                <button key={freq} type="button" onClick={() => setScheduleForm(f => ({ ...f, frequency: freq }))}
                  className={cn('px-3 py-2.5 text-sm font-medium rounded-lg border transition-all capitalize',
                    scheduleForm.frequency === freq ? 'bg-navy-700 text-white border-navy-700' : 'bg-white text-content-secondary border-gray-200 hover:border-gray-400'
                  )}>{freq}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-content-primary mb-1.5">Recipients <span className="text-red-500">*</span></label>
            <input type="text" value={scheduleForm.recipients} onChange={(e) => setScheduleForm(f => ({ ...f, recipients: e.target.value }))}
              placeholder="email1@company.com, email2@company.com"
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all" />
            <p className="text-xs text-content-muted mt-1">Separate multiple emails with commas</p>
          </div>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
            <Button variant="outline" onClick={() => setShowScheduleModal(false)}>Cancel</Button>
            <Button onClick={handleSaveSchedule} icon={<CalendarPlus className="w-3.5 h-3.5" />}>
              {editingSchedule ? 'Update Schedule' : 'Create Schedule'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
