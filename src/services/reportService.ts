import { mockCashFlowData, mockExpenseData, mockRevenueData, mockBudgetData, mockReports, mockScheduledReports } from '@/data/mock';
import type { ReportConfig, ScheduledReport, ChartDataPoint } from '@/types';

export const reportService = {
  async getReports(): Promise<ReportConfig[]> {
    await new Promise((r) => setTimeout(r, 200));
    return [...mockReports];
  },

  async getScheduled(): Promise<ScheduledReport[]> {
    await new Promise((r) => setTimeout(r, 200));
    return [...mockScheduledReports];
  },

  async getCashFlowData(): Promise<ChartDataPoint[]> {
    await new Promise((r) => setTimeout(r, 150));
    return mockCashFlowData;
  },

  async getExpenseData(): Promise<ChartDataPoint[]> {
    await new Promise((r) => setTimeout(r, 150));
    return mockExpenseData;
  },

  async getRevenueData(): Promise<ChartDataPoint[]> {
    await new Promise((r) => setTimeout(r, 150));
    return mockRevenueData;
  },

  async getBudgetData(): Promise<ChartDataPoint[]> {
    await new Promise((r) => setTimeout(r, 150));
    return mockBudgetData;
  },
};
