import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { ChartDataPoint } from '@/types';

interface BudgetComparisonChartProps {
  data: ChartDataPoint[];
}

export function BudgetComparisonChart({ data }: BudgetComparisonChartProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-card">
      <h3 className="text-sm font-semibold text-content-primary mb-4">Budget vs Actual</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
          <XAxis
            type="number"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: '#64748B' }}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: '#64748B' }}
            width={90}
          />
          <Tooltip
            contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07)' }}
            formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Bar dataKey="budget" name="Budget" fill="#94A3B8" radius={[0, 4, 4, 0]} maxBarSize={20} />
          <Bar dataKey="actual" name="Actual" fill="#DC2626" radius={[0, 4, 4, 0]} maxBarSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
