import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from 'recharts';
import { formatCurrency } from '@/utils';
import type { CashFlowChartData } from '@/types';

export const CashFlowTrendChart: React.FC<{ data: CashFlowChartData }> = ({ data }) => {
  const chartData = data.labels.map((l, i) => ({
    month: l, Inflow: data.inflow[i], Outflow: data.outflow[i], Net: data.net[i],
  }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="inflowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#059669" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#059669" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="outflowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#DC2626" stopOpacity={0.08} />
            <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: '#94A3B8', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
        <Tooltip contentStyle={{ background: '#1E293B', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} formatter={(v: number, name: string) => [formatCurrency(v), name]} />
        <Area type="monotone" dataKey="Inflow" stroke="#059669" strokeWidth={2.5} fill="url(#inflowGrad)" dot={{ r: 3, fill: '#059669' }} />
        <Area type="monotone" dataKey="Outflow" stroke="#DC2626" strokeWidth={2.5} fill="url(#outflowGrad)" dot={{ r: 3, fill: '#DC2626' }} />
        <Line type="monotone" dataKey="Net" stroke="#1E293B" strokeWidth={2} strokeDasharray="6 4" dot={{ r: 2, fill: '#1E293B' }} />
      </AreaChart>
    </ResponsiveContainer>
  );
};
