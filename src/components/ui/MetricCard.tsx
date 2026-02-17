import React from 'react';
import { cn } from '@/utils';
import type { MetricData } from '@/types';
import {
  DollarSign, Clock, CreditCard, Calendar, TrendingUp, TrendingDown, Minus,
} from 'lucide-react';

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  DollarSign,
  Clock,
  CreditCard,
  Calendar,
  TrendingUp,
};

const colorMap: Record<string, { bg: string; icon: string }> = {
  blue: { bg: 'bg-blue-50', icon: 'text-blue-600' },
  yellow: { bg: 'bg-amber-50', icon: 'text-amber-600' },
  green: { bg: 'bg-emerald-50', icon: 'text-emerald-600' },
  red: { bg: 'bg-red-50', icon: 'text-red-600' },
  purple: { bg: 'bg-purple-50', icon: 'text-purple-600' },
};

interface MetricCardProps {
  metric: MetricData;
  delay?: number;
}

export function MetricCard({ metric, delay = 0 }: MetricCardProps) {
  const Icon = iconMap[metric.icon] || DollarSign;
  const colors = colorMap[metric.color] || colorMap.blue;

  return (
    <div
      className="bg-white rounded-lg border border-gray-200 p-5 shadow-card hover:shadow-card-hover transition-all duration-200 animate-fadeIn"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-content-tertiary uppercase tracking-wider">{metric.label}</p>
        <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', colors.bg)}>
          <Icon className={cn('w-4.5 h-4.5', colors.icon)} />
        </div>
      </div>
      <p className="text-2xl font-bold text-content-primary font-mono">{metric.value}</p>
      <div className="flex items-center gap-1 mt-2">
        {metric.change > 0 ? (
          <TrendingUp className="w-3.5 h-3.5 text-success" />
        ) : metric.change < 0 ? (
          <TrendingDown className="w-3.5 h-3.5 text-danger" />
        ) : (
          <Minus className="w-3.5 h-3.5 text-content-muted" />
        )}
        <span
          className={cn(
            'text-xs font-medium',
            metric.change > 0 ? 'text-success' : metric.change < 0 ? 'text-danger' : 'text-content-muted'
          )}
        >
          {metric.change > 0 ? '+' : ''}{metric.change}%
        </span>
        <span className="text-xs text-content-muted">{metric.changeLabel}</span>
      </div>
    </div>
  );
}
