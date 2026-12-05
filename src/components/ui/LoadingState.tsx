import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export function LoadingState({ label = 'Memuat...', className }: { label?: string; className?: string }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 py-12 text-text-secondary',
        className,
      )}
      role="status"
    >
      <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
