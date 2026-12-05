import { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  Package,
  ReceiptText,
  Tag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { SalesChart } from '@/components/shared/SalesChart';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { useDataStore } from '@/stores/dataStore';
import {
  categorySales,
  filterByDateRange,
  groupSalesByDay,
  paymentMethodBreakdown,
  summarizeTransactions,
  topSellingProducts,
  type CategorySalesRow,
  type PaymentMethodRow,
  type ProductSalesRow,
} from '@/utils/reports';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';
import { formatCurrency, formatNumber } from '@/utils/money';
import { PAYMENT_METHOD_LABELS } from '@/utils/constants';
import { cn } from '@/utils/cn';

const PERIODS = [
  { value: 'today', label: 'Hari Ini', days: 1 },
  { value: '7d', label: '7 Hari', days: 7 },
  { value: '30d', label: '30 Hari', days: 30 },
  { value: '90d', label: '90 Hari', days: 90 },
  { value: 'all', label: 'Semua', days: null },
] as const;

type PeriodValue = (typeof PERIODS)[number]['value'];

export function ReportsPage() {
  const transactions = useDataStore((s) => s.transactions);
  const categories = useDataStore((s) => s.categories);
  const products = useDataStore((s) => s.products);
  const [period, setPeriod] = useState<PeriodValue>('30d');

  const filtered = useMemo(() => {
    const option = PERIODS.find((p) => p.value === period)!;
    if (option.days === null) return transactions;
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - (option.days - 1));
    from.setHours(0, 0, 0, 0);
    return filterByDateRange(transactions, from, to);
  }, [transactions, period]);

  const summary = useMemo(() => summarizeTransactions(filtered), [filtered]);
  const chartDays = useMemo(() => {
    const option = PERIODS.find((p) => p.value === period)!;
    return option.days ?? 30;
  }, [period]);
  const chartData = useMemo(() => groupSalesByDay(filtered, chartDays), [filtered, chartDays]);
  const productRows = useMemo(() => topSellingProducts(filtered, 100), [filtered]);
  const categoryRows = useMemo(
    () => categorySales(filtered, products, categories),
    [filtered, products, categories],
  );
  const paymentRows = useMemo(() => paymentMethodBreakdown(filtered), [filtered]);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const hasSales = productRows.length > 0;

  const tableRows = productRows.map((r) => [r.productName, r.sku ?? '', r.quantity, r.revenue]);
  const tableHeaders = ['Produk', 'SKU', 'Qty Terjual', 'Pendapatan'];

  const exportCSV = () => exportToCSV(`laporan-produk-${dateStamp}.csv`, tableHeaders, tableRows);
  const exportExcel = () =>
    exportToExcel(`laporan-produk-${dateStamp}.xls`, 'Laporan Penjualan Produk', tableHeaders, tableRows);
  const exportPDF = () =>
    exportToPDF(`laporan-produk-${dateStamp}.pdf`, 'Laporan Penjualan Produk', tableHeaders, tableRows);

  const productColumns: Column<ProductSalesRow>[] = [
    {
      key: 'product',
      header: 'Produk',
      render: (r) => (
        <div>
          <p className="font-medium text-text-primary">{r.productName}</p>
          {r.sku && <p className="text-xs text-text-secondary">{r.sku}</p>}
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Qty',
      align: 'right',
      render: (r) => <span className="font-medium">{formatNumber(r.quantity)}</span>,
    },
    {
      key: 'revenue',
      header: 'Pendapatan',
      align: 'right',
      render: (r) => <span className="font-semibold">{formatCurrency(r.revenue)}</span>,
    },
  ];

  const categoryColumns: Column<CategorySalesRow>[] = [
    {
      key: 'name',
      header: 'Kategori',
      render: (r) => <span className="font-medium">{r.categoryName}</span>,
    },
    {
      key: 'qty',
      header: 'Qty',
      align: 'right',
      render: (r) => <span>{formatNumber(r.quantity)}</span>,
    },
    {
      key: 'revenue',
      header: 'Pendapatan',
      align: 'right',
      render: (r) => <span className="font-semibold">{formatCurrency(r.revenue)}</span>,
    },
  ];

  const paymentColumns: Column<PaymentMethodRow>[] = [
    {
      key: 'method',
      header: 'Metode',
      render: (r) => <Badge variant="neutral">{PAYMENT_METHOD_LABELS[r.method]}</Badge>,
    },
    {
      key: 'count',
      header: 'Transaksi',
      align: 'center',
      render: (r) => <span>{formatNumber(r.count)}</span>,
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (r) => <span className="font-semibold">{formatCurrency(r.total)}</span>,
    },
  ];

  return (
    <div>
      <PageHeader title="Laporan" description="Analisis penjualan dan ringkasan operasional toko" />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg border border-border bg-surface p-0.5">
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
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV} disabled={!hasSales}>
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={exportExcel} disabled={!hasSales}>
            <FileSpreadsheet className="h-4 w-4" /> Excel
          </Button>
          <Button variant="outline" size="sm" onClick={exportPDF} disabled={!hasSales}>
            <FileText className="h-4 w-4" /> PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Gross Sales"
          value={formatCurrency(summary.grossSales)}
          icon={BarChart3}
          iconClassName="bg-blue-50 text-primary-600"
        />
        <StatCard
          title="Net Sales"
          value={formatCurrency(summary.netSales)}
          icon={TrendingUp}
          iconClassName="bg-green-50 text-success"
        />
        <StatCard
          title="Total Transaksi"
          value={formatNumber(summary.totalTransactions)}
          icon={ReceiptText}
          iconClassName="bg-purple-50 text-purple-600"
        />
        <StatCard
          title="Total Item Terjual"
          value={formatNumber(summary.totalItemsSold)}
          icon={Package}
          iconClassName="bg-amber-50 text-warning"
        />
        <StatCard
          title="Total Diskon"
          value={formatCurrency(summary.totalDiscount)}
          icon={Wallet}
          iconClassName="bg-red-50 text-danger"
        />
        <StatCard
          title="Rata-rata Transaksi"
          value={formatCurrency(summary.averageTransactionValue)}
          icon={ReceiptText}
          iconClassName="bg-slate-100 text-slate-600"
        />
      </div>

      <div className="mt-6 rounded-xl border border-border bg-surface p-5 shadow-card">
        <div className="mb-4">
          <h2 className="text-section-title font-semibold text-text-primary">Grafik Penjualan</h2>
          <p className="text-sm text-text-secondary">Penjualan harian</p>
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

      <div className="mt-6 rounded-xl border border-border bg-surface shadow-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-section-title font-semibold text-text-primary">Penjualan per Produk</h2>
          <p className="text-sm text-text-secondary">Produk terlaris pada periode terpilih</p>
        </div>
        <DataTable
          columns={productColumns}
          data={productRows}
          rowKey={(r) => r.productId}
          emptyState={
            <EmptyState
              title="Belum ada data"
              description="Belum ada produk terjual pada periode ini."
              className="m-4 border-0"
            />
          }
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface shadow-card">
          <div className="flex items-center gap-2 border-b border-border px-5 py-4">
            <Tag className="h-5 w-5 text-primary-600" />
            <h2 className="text-section-title font-semibold text-text-primary">
              Penjualan per Kategori
            </h2>
          </div>
          <DataTable
            columns={categoryColumns}
            data={categoryRows}
            rowKey={(r) => r.categoryId}
            emptyState={<EmptyState title="Belum ada data" className="m-4 border-0" />}
          />
        </div>
        <div className="rounded-xl border border-border bg-surface shadow-card">
          <div className="flex items-center gap-2 border-b border-border px-5 py-4">
            <Wallet className="h-5 w-5 text-primary-600" />
            <h2 className="text-section-title font-semibold text-text-primary">
              Metode Pembayaran
            </h2>
          </div>
          <DataTable
            columns={paymentColumns}
            data={paymentRows}
            rowKey={(r) => r.method}
            emptyState={<EmptyState title="Belum ada data" className="m-4 border-0" />}
          />
        </div>
      </div>
    </div>
  );
}
