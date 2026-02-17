import React from 'react';
import { cn, formatRelativeTime } from '@/utils';
import type { ActivityEvent } from '@/types';
import {
  CreditCard, CheckCircle, Upload, FileText, Sparkles,
  AlertTriangle, ArrowUpRight, PenLine, Clock, BarChart3,
} from 'lucide-react';

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  CreditCard, CheckCircle, Upload, FileText, Sparkles,
  AlertTriangle, ArrowUpRight, PenLine, Clock, BarChart3,
};

const typeColors: Record<string, string> = {
  invoice: 'bg-blue-50 text-blue-600',
  payment: 'bg-emerald-50 text-emerald-600',
  document: 'bg-purple-50 text-purple-600',
  approval: 'bg-amber-50 text-amber-600',
  system: 'bg-gray-100 text-gray-600',
};

interface ActivityFeedProps {
  events: ActivityEvent[];
  maxItems?: number;
}

export function ActivityFeed({ events, maxItems = 10 }: ActivityFeedProps) {
  const items = events.slice(0, maxItems);

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-card">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-content-primary">Recent Activity</h3>
      </div>
      <div className="divide-y divide-gray-50">
        {items.map((event, i) => {
          const Icon = iconMap[event.icon] || FileText;
          return (
            <div
              key={event.id}
              className="flex items-start gap-3 px-5 py-3.5 hover:bg-gray-50/50 transition-colors animate-slideIn"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', typeColors[event.type])}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-content-primary">{event.title}</p>
                <p className="text-xs text-content-tertiary mt-0.5">{event.description}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-content-muted whitespace-nowrap">{formatRelativeTime(event.timestamp)}</p>
                {event.user && (
                  <p className="text-xs text-content-muted mt-0.5">{event.user}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
