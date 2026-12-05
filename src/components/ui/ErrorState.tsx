import { CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function ErrorState({
  title = 'Terjadi kesalahan',
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white px-6 py-12 text-center">
      <div className="mb-3 rounded-full bg-red-50 p-3">
        <CircleAlert className="h-6 w-6 text-danger" />
      </div>
      <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-text-secondary">{message}</p>}
      {onRetry && (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  );
}
