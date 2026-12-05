import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  iconClassName?: string;
  hint?: string;
  trend?: { value: string; positive: boolean };
}

export function StatCard({ title, value, icon: Icon, iconClassName, hint, trend }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-text-secondary">{title}</span>
        <div className={cn('rounded-lg bg-slate-100 p-2', iconClassName)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-2 text-2xl font-bold text-text-primary">{value}</p>
      <div className="mt-1 flex items-center gap-2">
        {trend && (
          <span
            className={cn(
              'text-xs font-medium',
              trend.positive ? 'text-success' : 'text-danger',
            )}
          >
            {trend.value}
          </span>
        )}
        {hint && <span className="text-xs text-text-secondary">{hint}</span>}
      </div>
    </div>
  );
}
