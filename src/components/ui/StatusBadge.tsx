import { Badge } from '@/components/ui/Badge';
import {
  TRANSACTION_STATUS_LABELS,
} from '@/utils/constants';
import type { TransactionStatus } from '@/types';

export function StatusBadge({ status }: { status: TransactionStatus }) {
  const variant = status === 'completed' ? 'success' : 'danger';
  return <Badge variant={variant}>{TRANSACTION_STATUS_LABELS[status]}</Badge>;
}
