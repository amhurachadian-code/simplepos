import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, Tags } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/SearchInput';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { CategoryFormModal } from '@/features/categories/CategoryFormModal';
import { categoryIcon } from '@/components/shared/CategoryIcon';
import { useDataStore } from '@/stores/dataStore';
import { toast } from '@/stores/uiStore';
import { useDebounce } from '@/hooks/useDebounce';
import type { Category } from '@/types';

export function CategoriesPage() {
  const categories = useDataStore((s) => s.categories);
  const products = useDataStore((s) => s.products);
  const deleteCategory = useDataStore((s) => s.deleteCategory);
  const toggleCategoryActive = useDataStore((s) => s.toggleCategoryActive);

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const debounced = useDebounce(search, 200);
  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, debounced]);

  const countProducts = (id: string) => products.filter((p) => p.categoryId === id).length;

  const columns: Column<Category>[] = [
    {
      key: 'name',
      header: 'Kategori',
      render: (c) => {
        const Icon = categoryIcon(c.icon);
        return (
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${c.color}22`, color: c.color }}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium text-text-primary">{c.name}</p>
              <p className="text-xs text-text-secondary">{c.description || '-'}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'products',
      header: 'Jumlah Produk',
      align: 'center',
      render: (c) => <span className="font-medium">{countProducts(c.id)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => (
        <Badge variant={c.isActive ? 'success' : 'neutral'}>
          {c.isActive ? 'Aktif' : 'Nonaktif'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (c) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => {
              const res = toggleCategoryActive(c.id);
              if (!res.ok && res.error) toast(res.error, 'error');
            }}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            title="Aktif/Nonaktifkan"
          >
            <Badge variant="neutral" className="pointer-events-none">
              {c.isActive ? 'Nonaktif' : 'Aktif'}
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(c);
              setFormOpen(true);
            }}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary-600"
            title="Edit kategori"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(c)}
            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-danger"
            title="Hapus kategori"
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
        title="Kategori"
        description={`${categories.length} kategori`}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Tambah Kategori
          </Button>
        }
      />

      <div className="mb-4 max-w-md">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          placeholder="Cari kategori..."
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(c) => c.id}
        emptyState={
          <EmptyState icon={Tags} title="Tidak ada kategori" description="Tambahkan kategori baru." />
        }
      />

      <CategoryFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        category={editing}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Hapus Kategori"
        message={`Yakin ingin menghapus kategori "${deleting?.name}"?`}
        confirmLabel="Hapus"
        onConfirm={() => {
          if (!deleting) return;
          const res = deleteCategory(deleting.id);
          if (res.ok) toast('Kategori dihapus.', 'success');
          else toast(res.error ?? 'Gagal menghapus kategori.', 'error');
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
