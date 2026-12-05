import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  Package,
  ReceiptText,
  TriangleAlert,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { SalesChart } from '@/components/shared/SalesChart';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useDataStore } from '@/stores/dataStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { groupSalesByDay, topSellingProducts } from '@/utils/reports';
import { formatCurrency } from '@/utils/money';
import { formatDateTime } from '@/utils/format';
import { PAYMENT_METHOD_LABELS } from '@/utils/constants';
import { cn } from '@/utils/cn';

const PERIODS = [
  { value: 7, label: '7 Hari' },
  { value: 14, label: '14 Hari' },
  { value: 30, label: '30 Hari' },
];

export function DashboardPage() {
  const products = useDataStore((s) => s.products);
  const transactions = useDataStore((s) => s.transactions);
  const categories = useDataStore((s) => s.categories);
  const settings = useSettingsStore((s) => s.settings);
  const [period, setPeriod] = useState(7);

  const today = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const todayTx = transactions.filter(
      (t) => t.status === 'completed' && new Date(t.date) >= start,
    );
    return {
      sales: todayTx.reduce((s, t) => s + t.total, 0),
      count: todayTx.length,
    };
  }, [transactions]);

  const totalProducts = products.length;
  const lowStock = products.filter((p) => p.isActive && p.stock <= p.minStock);
  const totalTransactions = transactions.filter((t) => t.status === 'completed').length;

  const chartData = useMemo(
    () => groupSalesByDay(transactions, period),
    [transactions, period],
  );

  const recent = transactions.slice(0, 6);
  const bestSelling = topSellingProducts(transactions, 5);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Ringkasan operasional ${settings.store.storeName}`}
        actions={
          <Link
            to="/pos"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-medium text-white transition-colors hover:bg-primary-700"
          >
            <ReceiptText className="h-4 w-4" />
            Buka Kasir
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Penjualan Hari Ini"
          value={formatCurrency(today.sales)}
          icon={Banknote}
          iconClassName="bg-green-50 text-success"
          hint={`${today.count} transaksi`}
        />
        <StatCard
          title="Total Transaksi"
          value={String(totalTransactions)}
          icon={ReceiptText}
          iconClassName="bg-blue-50 text-primary-600"
          hint="Transaksi selesai"
        />
        <StatCard
          title="Total Produk"
          value={String(totalProducts)}
          icon={Package}
          iconClassName="bg-purple-50 text-purple-600"
          hint="Produk terdaftar"
        />
        <StatCard
          title="Stok Menipis"
          value={String(lowStock.length)}
          icon={TriangleAlert}
          iconClassName="bg-amber-50 text-warning"
          hint="Perlu restok"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5 shadow-card xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-section-title font-semibold text-text-primary">
                Grafik Penjualan
              </h2>
              <p className="text-sm text-text-secondary">Penjualan harian</p>
            </div>
            <div className="flex rounded-lg border border-border p-0.5">
              {PERIODS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPeriod(p.value)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    period === p.value
                      ? 'bg-primary-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100',
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          {chartData.some((d) => d.total > 0) ? (
            <SalesChart data={chartData} />
          ) : (
            <EmptyState
              title="Belum ada penjualan"
              description="Grafik akan tampil setelah ada transaksi selesai."
              className="border-0"
            />
          )}
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-warning" />
            <h2 className="text-section-title font-semibold text-text-primary">
              Produk Terlaris
            </h2>
          </div>
          {bestSelling.length === 0 ? (
            <EmptyState title="Belum ada data" className="border-0" />
          ) : (
            <ol className="space-y-3">
              {bestSelling.map((p, i) => (
                <li key={p.productId} className="flex items-center gap-3">
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      i === 0
                        ? 'bg-amber-100 text-amber-700'
                        : i === 1
                          ? 'bg-slate-200 text-slate-600'
                          : i === 2
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-slate-100 text-slate-500',
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-text-primary">
                      {p.productName}
                    </p>
                    <p className="text-xs text-text-secondary">{p.quantity} terjual</p>
                  </div>
                  <span className="text-sm font-semibold text-text-primary">
                    {formatCurrency(p.revenue)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface shadow-card xl:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-section-title font-semibold text-text-primary">
              Transaksi Terbaru
            </h2>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              Lihat semua <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="p-5">
              <EmptyState title="Belum ada transaksi" description="Mulai transaksi dari halaman Kasir." />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-primary">{t.id}</p>
                    <p className="text-xs text-text-secondary">{formatDateTime(t.date)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="neutral">{PAYMENT_METHOD_LABELS[t.paymentMethod]}</Badge>
                    <StatusBadge status={t.status} />
                    <span className="w-24 text-right text-sm font-semibold text-text-primary">
                      {formatCurrency(t.total)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <TriangleAlert className="h-5 w-5 text-warning" />
            <h2 className="text-section-title font-semibold text-text-primary">
              Stok Menipis
            </h2>
          </div>
          {lowStock.length === 0 ? (
            <EmptyState title="Stok aman" description="Tidak ada produk di bawah stok minimum." className="border-0" />
          ) : (
            <ul className="space-y-3">
              {lowStock.slice(0, 8).map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <li key={p.id} className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-text-primary">{p.name}</p>
                      <p className="text-xs text-text-secondary">{cat?.name ?? '-'}</p>
                    </div>
                    <Badge variant={p.stock === 0 ? 'danger' : 'warning'}>
                      {p.stock === 0 ? 'Habis' : `${p.stock} ${p.unit}`}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
          <Link
            to="/inventory"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            Kelola stok <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
