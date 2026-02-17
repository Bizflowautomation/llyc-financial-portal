import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoiceService } from '@/services/invoiceService';
import { documentService } from '@/services/documentService';
import { reportService } from '@/services/reportService';
import { api } from '@/services/api';
import type { DashboardMetrics, ActivityItem, CashFlowData, Notification } from '@/types';

// ── Dashboard hooks ──

export function useDashboardMetrics() {
  return useQuery({
    queryKey: ['dashboard', 'metrics'],
    queryFn: () => api.get<DashboardMetrics>('/dashboard/metrics'),
    staleTime: 30_000,
  });
}

export function useDashboardActivity() {
  return useQuery({
    queryKey: ['dashboard', 'activity'],
    queryFn: () => api.get<ActivityItem[]>('/dashboard/activity'),
    staleTime: 30_000,
  });
}

export function useDashboardCashflow() {
  return useQuery({
    queryKey: ['dashboard', 'cashflow'],
    queryFn: () => api.get<CashFlowData>('/dashboard/cashflow'),
    staleTime: 60_000,
  });
}

// ── Invoice hooks ──

export function useInvoices(params?: { status?: string; search?: string }) {
  return useQuery({
    queryKey: ['invoices', params],
    queryFn: () => invoiceService.list(params),
    staleTime: 15_000,
  });
}

export function useInvoiceDetail(id: string) {
  return useQuery({
    queryKey: ['invoices', id],
    queryFn: () => invoiceService.getById(id),
    enabled: !!id,
  });
}

export function useApproveInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => invoiceService.approve(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
    },
  });
}

export function useRejectInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      invoiceService.reject(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
    },
  });
}

// ── Document hooks ──

export function useDocuments(category?: string) {
  return useQuery({
    queryKey: ['documents', category],
    queryFn: () => documentService.list(category),
    staleTime: 30_000,
  });
}

// ── Report hooks ──

export function useReportSummary() {
  return useQuery({
    queryKey: ['reports', 'summary'],
    queryFn: () => reportService.getSummary(),
    staleTime: 60_000,
  });
}

export function useCashFlowChart() {
  return useQuery({
    queryKey: ['reports', 'cashflow'],
    queryFn: () => reportService.getCashFlowChart(),
    staleTime: 60_000,
  });
}

export function useExpensesChart() {
  return useQuery({
    queryKey: ['reports', 'expenses'],
    queryFn: () => reportService.getExpensesChart(),
    staleTime: 60_000,
  });
}

export function useRevenueChart() {
  return useQuery({
    queryKey: ['reports', 'revenue'],
    queryFn: () => reportService.getRevenueChart(),
    staleTime: 60_000,
  });
}

export function useBudgetChart() {
  return useQuery({
    queryKey: ['reports', 'budget'],
    queryFn: () => reportService.getBudgetChart(),
    staleTime: 60_000,
  });
}

// ── Notification hooks ──

export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<Notification[]>('/notifications'),
    staleTime: 30_000,
  });
}
