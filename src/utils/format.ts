import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

/** Format tanggal: dd MMM yyyy */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd MMM yyyy', { locale: id });
}

/** Format tanggal & waktu: dd MMM yyyy HH:mm */
export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd MMM yyyy, HH:mm', { locale: id });
}

/** Format waktu: HH:mm:ss */
export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'HH:mm', { locale: id });
}
