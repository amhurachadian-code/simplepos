import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, Users as UsersIcon } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/SearchInput';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { UserFormModal } from '@/features/users/UserFormModal';
import { useDataStore } from '@/stores/dataStore';
import { useCurrentUser } from '@/stores/authStore';
import { toast } from '@/stores/uiStore';
import { useDebounce } from '@/hooks/useDebounce';
import { ROLE_LABELS } from '@/utils/constants';
import type { User } from '@/types';

export function UsersPage() {
  const users = useDataStore((s) => s.users);
  const deleteUser = useDataStore((s) => s.deleteUser);
  const toggleUserActive = useDataStore((s) => s.toggleUserActive);
  const currentUser = useCurrentUser();

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);

  const debounced = useDebounce(search, 200);
  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q),
    );
  }, [users, debounced]);

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Nama',
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
            {u.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-text-primary">{u.name}</p>
            <p className="text-xs text-text-secondary">{u.username}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <Badge variant={u.role === 'owner' ? 'primary' : u.role === 'admin' ? 'info' : 'neutral'}>
          {ROLE_LABELS[u.role]}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <Badge variant={u.isActive ? 'success' : 'danger'}>
          {u.isActive ? 'Aktif' : 'Nonaktif'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (u) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => {
              const res = toggleUserActive(u.id);
              if (!res.ok && res.error) toast(res.error, 'error');
            }}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            title={u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
          >
            <Badge variant="neutral" className="pointer-events-none">
              {u.isActive ? 'Nonaktif' : 'Aktif'}
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(u);
              setFormOpen(true);
            }}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary-600"
            title="Edit pengguna"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(u)}
            disabled={u.id === currentUser?.id}
            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-danger disabled:opacity-40"
            title={u.id === currentUser?.id ? 'Tidak bisa menghapus akun sendiri' : 'Hapus pengguna'}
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
        title="Pengguna"
        description={`${users.length} pengguna terdaftar`}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Tambah Pengguna
          </Button>
        }
      />

      <div className="mb-4 max-w-md">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          placeholder="Cari nama atau username..."
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(u) => u.id}
        emptyState={
          <EmptyState
            icon={UsersIcon}
            title="Tidak ada pengguna"
            description="Tambahkan pengguna baru."
          />
        }
      />

      <UserFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        user={editing}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Hapus Pengguna"
        message={`Yakin ingin menghapus "${deleting?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus"
        onConfirm={() => {
          if (!deleting) return;
          const res = deleteUser(deleting.id);
          if (res.ok) toast('Pengguna dihapus.', 'success');
          else toast(res.error ?? 'Gagal menghapus pengguna.', 'error');
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
