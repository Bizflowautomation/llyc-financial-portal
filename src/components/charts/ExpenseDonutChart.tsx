import React from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { ChartDataPoint } from '@/types';

const COLORS = ['#DC2626', '#1E293B', '#059669', '#D97706', '#7C3AED'];

interface ExpenseDonutChartProps {
  data: ChartDataPoint[];
}

export function ExpenseDonutChart({ data }: ExpenseDonutChartProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-card">
      <h3 className="text-sm font-semibold text-content-primary mb-4">Expense Breakdown</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={100}
            paddingAngle={3}
            dataKey="value"
            nameKey="name"
            stroke="none"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07)' }}
            formatter={(value: number) => [`${value}%`, '']}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
            formatter={(value) => <span className="text-content-secondary">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
