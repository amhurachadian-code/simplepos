import { useMemo, useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle, Boxes, SlidersHorizontal } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  StockAdjustModal,
  type StockMode,
} from '@/features/inventory/StockAdjustModal';
import { useDataStore } from '@/stores/dataStore';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDateTime } from '@/utils/format';
import { STOCK_MOVEMENT_LABELS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import type { Product, StockMovement } from '@/types';

const PAGE_SIZE = 10;

const movementVariant = {
  stock_in: 'success',
  stock_out: 'danger',
  adjustment: 'warning',
  sales: 'info',
  cancellation_return: 'primary',
} as const;

export function InventoryPage() {
  const products = useDataStore((s) => s.products);
  const categories = useDataStore((s) => s.categories);
  const movements = useDataStore((s) => s.stockMovements);

  const [tab, setTab] = useState<'stock' | 'history'>('stock');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [mode, setMode] = useState<StockMode>('stock_in');

  const debounced = useDebounce(search, 200);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
      if (status === 'low' && !(p.stock <= p.minStock)) return false;
      if (status === 'out' && p.stock !== 0) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }, [products, debounced, categoryId, status]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openModal = (product: Product, m: StockMode) => {
    setSelected(product);
    setMode(m);
    setModalOpen(true);
  };

  const stockColumns: Column<Product>[] = [
    {
      key: 'product',
      header: 'Produk',
      render: (p) => (
        <div>
          <p className="font-medium text-text-primary">{p.name}</p>
          <p className="text-xs text-text-secondary">{p.sku}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (p) => (
        <span className="text-text-secondary">
          {categories.find((c) => c.id === p.categoryId)?.name ?? '-'}
        </span>
      ),
    },
    {
      key: 'stock',
      header: 'Stok',
      align: 'right',
      render: (p) => (
        <span className={cn('font-semibold', p.stock === 0 ? 'text-danger' : p.stock <= p.minStock ? 'text-warning' : 'text-text-primary')}>
          {p.stock} {p.unit}
        </span>
      ),
    },
    {
      key: 'min',
      header: 'Min',
      align: 'right',
      render: (p) => (
        <span className="text-text-secondary">
          {p.minStock} {p.unit}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <Badge variant={p.stock === 0 ? 'danger' : p.stock <= p.minStock ? 'warning' : 'success'}>
          {p.stock === 0 ? 'Habis' : p.stock <= p.minStock ? 'Menipis' : 'Aman'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (p) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => openModal(p, 'stock_in')}
            className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-success hover:bg-green-50"
            title="Stok masuk"
          >
            <ArrowDownCircle className="h-4 w-4" /> Masuk
          </button>
          <button
            type="button"
            onClick={() => openModal(p, 'stock_out')}
            className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-danger hover:bg-red-50"
            title="Stok keluar"
          >
            <ArrowUpCircle className="h-4 w-4" /> Keluar
          </button>
          <button
            type="button"
            onClick={() => openModal(p, 'adjust')}
            className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-50"
            title="Penyesuaian stok"
          >
            <SlidersHorizontal className="h-4 w-4" /> Sesuaikan
          </button>
        </div>
      ),
    },
  ];

  const historyColumns: Column<StockMovement>[] = [
    {
      key: 'date',
      header: 'Tanggal',
      render: (m) => <span className="text-text-secondary">{formatDateTime(m.date)}</span>,
    },
    {
      key: 'product',
      header: 'Produk',
      render: (m) => <span className="font-medium text-text-primary">{m.productName}</span>,
    },
    {
      key: 'type',
      header: 'Jenis',
      render: (m) => <Badge variant={movementVariant[m.type]}>{STOCK_MOVEMENT_LABELS[m.type]}</Badge>,
    },
    {
      key: 'qty',
      header: 'Qty',
      align: 'right',
      render: (m) => (
        <span
          className={cn(
            'font-semibold',
            m.type === 'stock_in' || m.type === 'cancellation_return'
              ? 'text-success'
              : m.type === 'sales' || m.type === 'stock_out'
                ? 'text-danger'
                : 'text-warning',
          )}
        >
          {m.type === 'stock_in' || m.type === 'cancellation_return' ? '+' : '-'}
          {m.quantity}
        </span>
      ),
    },
    {
      key: 'prev',
      header: 'Stok Sebelum',
      align: 'right',
      render: (m) => <span className="text-text-secondary">{m.previousStock}</span>,
    },
    {
      key: 'new',
      header: 'Stok Sesudah',
      align: 'right',
      render: (m) => <span className="font-medium">{m.newStock}</span>,
    },
    {
      key: 'user',
      header: 'Petugas',
      render: (m) => <span className="text-text-secondary">{m.userName}</span>,
    },
    {
      key: 'notes',
      header: 'Catatan',
      render: (m) => <span className="text-text-secondary">{m.notes || '-'}</span>,
    },
  ];

  return (
    <div>
      <PageHeader title="Stok Barang" description="Kelola persediaan dan riwayat perubahan stok" />

      <div className="mb-4 flex gap-1 rounded-lg border border-border bg-surface p-1 w-fit">
        <button
          type="button"
          onClick={() => setTab('stock')}
          className={cn(
            'rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
            tab === 'stock' ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100',
          )}
        >
          Daftar Stok
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={cn(
            'rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
            tab === 'history' ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100',
          )}
        >
          Riwayat Perubahan
        </button>
      </div>

      {tab === 'stock' ? (
        <>
          <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <SearchInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              onClear={() => setSearch('')}
              placeholder="Cari produk atau SKU..."
            />
            <Select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'all', label: 'Semua Kategori' },
                ...categories.map((c) => ({ value: c.id, label: c.name })),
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
                { value: 'low', label: 'Stok Menipis' },
                { value: 'out', label: 'Stok Habis' },
              ]}
            />
          </div>
          <DataTable
            columns={stockColumns}
            data={paged}
            rowKey={(p) => p.id}
            emptyState={
              <EmptyState icon={Boxes} title="Tidak ada produk" description="Tambahkan produk terlebih dahulu." />
            }
          />
          <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
        </>
      ) : (
        <DataTable
          columns={historyColumns}
          data={movements.slice(0, 200)}
          rowKey={(m) => m.id}
          emptyState={
            <EmptyState
              icon={Boxes}
              title="Belum ada riwayat"
              description="Setiap perubahan stok akan tercatat di sini."
            />
          }
        />
      )}

      <StockAdjustModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelected(null);
        }}
        product={selected}
        mode={mode}
      />
    </div>
  );
}
