import { useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { useDataStore } from '@/stores/dataStore';
import { toast } from '@/stores/uiStore';
import { ROLE_LABELS } from '@/utils/constants';
import type { User, UserRole } from '@/types';

const userSchema = z.object({
  name: z.string().min(1, 'Nama wajib diisi.'),
  username: z.string().min(1, 'Username wajib diisi.'),
  password: z.string().optional(),
  role: z.enum(['owner', 'admin', 'cashier']),
  isActive: z.boolean(),
});

type UserFormValues = z.infer<typeof userSchema>;

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as UserRole[]).map((r) => ({
  value: r,
  label: ROLE_LABELS[r],
}));

export interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
  user?: User | null;
}

export function UserFormModal({ open, onClose, user }: UserFormModalProps) {
  const addUser = useDataStore((s) => s.addUser);
  const updateUser = useDataStore((s) => s.updateUser);

  const defaults = useMemo<UserFormValues>(
    () => ({
      name: user?.name ?? '',
      username: user?.username ?? '',
      password: '',
      role: user?.role ?? 'cashier',
      isActive: user?.isActive ?? true,
    }),
    [user],
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (open) reset(defaults);
  }, [open, defaults, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      name: values.name.trim(),
      username: values.username.trim(),
      password: values.password ?? '',
      role: values.role,
      isActive: values.isActive,
    };
    if (!user && !payload.password) {
      toast('Password wajib diisi.', 'error');
      return;
    }
    const result = user ? updateUser(user.id, payload) : addUser(payload);
    if (!result.ok) {
      toast(result.error ?? 'Gagal menyimpan pengguna.', 'error');
      return;
    }
    toast(user ? 'Pengguna diperbarui.' : 'Pengguna ditambahkan.', 'success');
    onClose();
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={user ? 'Edit Pengguna' : 'Tambah Pengguna'}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" form="user-form" loading={isSubmitting}>
            {user ? 'Simpan Perubahan' : 'Tambah Pengguna'}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Nama *"
          error={errors.name?.message}
          {...register('name')}
          placeholder="Nama lengkap"
        />
        <Input
          label="Username *"
          error={errors.username?.message}
          {...register('username')}
          placeholder="username"
          autoComplete="off"
        />
        <Input
          label={user ? 'Password (kosongkan jika tidak diubah)' : 'Password *'}
          type="password"
          error={errors.password?.message}
          {...register('password')}
          placeholder="Password"
          autoComplete="new-password"
        />
        <Select
          label="Role *"
          error={errors.role?.message}
          options={ROLE_OPTIONS}
          {...register('role')}
        />
        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Switch checked={field.value} onChange={field.onChange} label="Pengguna aktif" />
          )}
        />
      </form>
    </Modal>
  );
}
