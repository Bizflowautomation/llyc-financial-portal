import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrency } from '@/utils';
import type { CashFlowData } from '@/types';

interface CashFlowBarChartProps {
  data: CashFlowData;
}

export const CashFlowBarChart: React.FC<CashFlowBarChartProps> = ({ data }) => {
  const chartData = data.months.map((m, i) => ({
    month: m,
    Inflow: data.inflow[i],
    Outflow: data.outflow[i],
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: '#94A3B8', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
        <Tooltip
          contentStyle={{ background: '#1E293B', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }}
          formatter={(value: number, name: string) => [formatCurrency(value), name]}
          labelStyle={{ color: '#94A3B8' }}
        />
        <Bar dataKey="Inflow" fill="rgba(5,150,105,0.8)" radius={[6, 6, 0, 0]} barSize={20} />
        <Bar dataKey="Outflow" fill="rgba(220,38,38,0.7)" radius={[6, 6, 0, 0]} barSize={20} />
      </BarChart>
    </ResponsiveContainer>
  );
};
