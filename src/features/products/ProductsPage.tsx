import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, PackageSearch } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductFormModal } from '@/features/products/ProductFormModal';
import { useDataStore } from '@/stores/dataStore';
import { toast } from '@/stores/uiStore';
import { formatCurrency } from '@/utils/money';
import { useDebounce } from '@/hooks/useDebounce';
import { searchProducts } from '@/utils/productSearch';
import { cn } from '@/utils/cn';
import type { Product } from '@/types';

const PAGE_SIZE = 10;

export function ProductsPage() {
  const products = useDataStore((s) => s.products);
  const categories = useDataStore((s) => s.categories);
  const deleteProduct = useDataStore((s) => s.deleteProduct);
  const toggleProductActive = useDataStore((s) => s.toggleProductActive);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const debounced = useDebounce(search, 200);

  const filtered = useMemo(() => {
    let result = searchProducts(products, debounced, categoryId === 'all' ? undefined : categoryId);
    if (status === 'active') result = result.filter((p) => p.isActive);
    if (status === 'inactive') result = result.filter((p) => !p.isActive);
    return result;
  }, [products, debounced, categoryId, status]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? '-';

  const columns: Column<Product>[] = [
    {
      key: 'product',
      header: 'Produk',
      render: (p) => (
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
            style={{
              backgroundColor: `${categories.find((c) => c.id === p.categoryId)?.color ?? '#E2E8F0'}22`,
              color: categories.find((c) => c.id === p.categoryId)?.color ?? '#94A3B8',
            }}
          >
            {p.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-text-primary">{p.name}</p>
            <p className="text-xs text-text-secondary">
              {p.sku}
              {p.barcode ? ` · ${p.barcode}` : ''}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (p) => <span className="text-text-secondary">{categoryName(p.categoryId)}</span>,
    },
    {
      key: 'price',
      header: 'Harga Jual',
      align: 'right',
      render: (p) => <span className="font-medium">{formatCurrency(p.sellingPrice)}</span>,
    },
    {
      key: 'stock',
      header: 'Stok',
      align: 'right',
      render: (p) => (
        <span
          className={cn(
            'font-medium',
            p.stock === 0 ? 'text-danger' : p.stock <= p.minStock ? 'text-warning' : 'text-text-primary',
          )}
        >
          {p.stock} {p.unit}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <Badge variant={p.isActive ? 'success' : 'neutral'}>
          {p.isActive ? 'Aktif' : 'Nonaktif'}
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
            onClick={() => {
              const res = toggleProductActive(p.id);
              if (!res.ok && res.error) toast(res.error, 'error');
            }}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            title={p.isActive ? 'Nonaktifkan produk' : 'Aktifkan produk'}
          >
            <Badge variant="neutral" className="pointer-events-none">
              {p.isActive ? 'Nonaktif' : 'Aktif'}
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(p);
              setFormOpen(true);
            }}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary-600"
            title="Edit produk"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(p)}
            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-danger"
            title="Hapus produk"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Produk"
        description={`${products.length} produk terdaftar`}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Tambah Produk
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-4">
        <SearchInput
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          onClear={() => setSearch('')}
          placeholder="Cari nama, SKU, barcode..."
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
          aria-label="Filter kategori"
        />
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'Semua Status' },
            { value: 'active', label: 'Aktif' },
            { value: 'inactive', label: 'Nonaktif' },
          ]}
          aria-label="Filter status"
        />
      </div>

      <DataTable
        columns={columns}
        data={paged}
        rowKey={(p) => p.id}
        emptyState={
          <EmptyState
            icon={PackageSearch}
            title="Tidak ada produk"
            description="Coba ubah filter atau tambahkan produk baru."
          />
        }
      />

      <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />

      <ProductFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        product={editing}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Hapus Produk"
        message={`Yakin ingin menghapus "${deleting?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus"
        onConfirm={() => {
          if (!deleting) return;
          const res = deleteProduct(deleting.id);
          if (res.ok) toast('Produk dihapus.', 'success');
          else toast(res.error ?? 'Gagal menghapus produk.', 'error');
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
