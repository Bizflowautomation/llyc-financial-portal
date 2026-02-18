// ============================================================
// TanStack Query Hooks – wired to Supabase services
// ============================================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoiceService } from '@/services/invoiceService';
import { documentService } from '@/services/documentService';
import { reportService } from '@/services/reportService';
import { notificationService } from '@/services/notificationService';
import { settingsService } from '@/services/settingsService';
import type { UserSettings } from '@/types';

// ── Dashboard hooks ──

export function useDashboardMetrics() {
  return useQuery({
    queryKey: ['dashboard', 'metrics'],
    queryFn: () => reportService.getDashboardMetrics(),
    staleTime: 30_000,
  });
}

export function useDashboardActivity() {
  return useQuery({
    queryKey: ['dashboard', 'activity'],
    queryFn: () => reportService.getActivityFeed(10),
    staleTime: 30_000,
  });
}

export function useDashboardCashflow() {
  return useQuery({
    queryKey: ['dashboard', 'cashflow'],
    queryFn: () => reportService.getCashFlowChart(),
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

export function useCreateInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof invoiceService.create>[0]) =>
      invoiceService.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useApproveInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => invoiceService.approve(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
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

export function useAddComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ invoiceId, text }: { invoiceId: string; text: string }) =>
      invoiceService.addComment(invoiceId, text),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['invoices', vars.invoiceId] });
    },
  });
}

export function useVendors() {
  return useQuery({
    queryKey: ['vendors'],
    queryFn: () => invoiceService.getVendors(),
    staleTime: 60_000,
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

export function useUploadDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, category }: { file: File; category?: string }) =>
      documentService.upload(file, category),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

export function useDeleteDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => documentService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documents'] });
    },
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
    queryFn: () => notificationService.list(),
    staleTime: 30_000,
    refetchInterval: 60_000, // Poll every minute as backup to realtime
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

// ── Settings hooks ──

export function useUserSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsService.get(),
    staleTime: 5 * 60_000,
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settings: UserSettings) => settingsService.update(settings),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] });
    },
  });
}
