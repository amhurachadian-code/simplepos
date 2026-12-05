import { useMemo, useState } from 'react';
import { Eye, Printer, ReceiptText } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { TransactionDetailModal } from '@/features/transactions/TransactionDetailModal';
import { useDataStore } from '@/stores/dataStore';
import { doPrint } from '@/stores/uiStore';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDateTime } from '@/utils/format';
import { formatCurrency } from '@/utils/money';
import { PAYMENT_METHOD_LABELS, PAYMENT_METHODS } from '@/utils/constants';
import { isCompleted } from '@/utils/reports';
import type { PaymentMethod, Transaction, TransactionStatus } from '@/types';

const PAGE_SIZE = 10;

export function TransactionsPage() {
  const transactions = useDataStore((s) => s.transactions);
  const [search, setSearch] = useState('');
  const [payment, setPayment] = useState('all');
  const [status, setStatus] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);

  const debounced = useDebounce(search, 200);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return transactions
      .filter((t) => {
        if (payment !== 'all' && t.paymentMethod !== (payment as PaymentMethod)) return false;
        if (status !== 'all' && t.status !== (status as TransactionStatus)) return false;
        if (fromDate) {
          const from = new Date(`${fromDate}T00:00:00`);
          if (new Date(t.date) < from) return false;
        }
        if (toDate) {
          const to = new Date(`${toDate}T23:59:59`);
          if (new Date(t.date) > to) return false;
        }
        if (!q) return true;
        return (
          t.id.toLowerCase().includes(q) ||
          t.cashierName.toLowerCase().includes(q) ||
          t.items.some((i) => i.productName.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, debounced, payment, status, fromDate, toDate]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const completedCount = transactions.filter(isCompleted).length;

  const columns: Column<Transaction>[] = [
    {
      key: 'id',
      header: 'Transaksi',
      render: (t) => (
        <div>
          <p className="font-medium text-text-primary">{t.id}</p>
          <p className="text-xs text-text-secondary">{formatDateTime(t.date)}</p>
        </div>
      ),
    },
    { key: 'cashier', header: 'Kasir', render: (t) => <span>{t.cashierName}</span> },
    {
      key: 'items',
      header: 'Total Item',
      align: 'center',
      render: (t) => (
        <span>{t.items.reduce((s, i) => s + i.quantity, 0)}</span>
      ),
    },
    {
      key: 'payment',
      header: 'Metode',
      render: (t) => <Badge variant="neutral">{PAYMENT_METHOD_LABELS[t.paymentMethod]}</Badge>,
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (t) => <span className="font-semibold">{formatCurrency(t.total)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (t) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => setDetailId(t.id)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary-600"
            title="Lihat detail"
          >
            <Eye className="h-4 w-4" />
          </button>
          {t.status === 'completed' && (
            <button
              type="button"
              onClick={() => doPrint(t)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary-600"
              title="Cetak struk"
            >
              <Printer className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const hasFilter =
    search || payment !== 'all' || status !== 'all' || fromDate || toDate;

  return (
    <div>
      <PageHeader
        title="Transaksi"
        description={`${completedCount} transaksi selesai · ${transactions.length} total`}
      />

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <SearchInput
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          onClear={() => setSearch('')}
          placeholder="Cari ID, kasir, produk..."
        />
        <Select
          value={payment}
          onChange={(e) => {
            setPayment(e.target.value);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'Semua Metode' },
            ...PAYMENT_METHODS.map((m) => ({ value: m, label: PAYMENT_METHOD_LABELS[m] })),
          ]}
        />
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'Semua Status' },
            { value: 'completed', label: 'Selesai' },
            { value: 'cancelled', label: 'Dibatalkan' },
          ]}
        />
        <Input
          type="date"
          label="Dari"
          value={fromDate}
          onChange={(e) => {
            setFromDate(e.target.value);
            setPage(1);
          }}
        />
        <Input
          type="date"
          label="Sampai"
          value={toDate}
          onChange={(e) => {
            setToDate(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        columns={columns}
        data={paged}
        rowKey={(t) => t.id}
        emptyState={
          <EmptyState
            icon={ReceiptText}
            title={hasFilter ? 'Tidak ada transaksi yang cocok' : 'Belum ada transaksi'}
            description={
              hasFilter
                ? 'Coba ubah filter pencarian.'
                : 'Transaksi dari halaman Kasir akan tampil di sini.'
            }
          />
        }
      />

      <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />

      <TransactionDetailModal
        open={!!detailId}
        onClose={() => setDetailId(null)}
        transactionId={detailId}
      />
    </div>
  );
}
