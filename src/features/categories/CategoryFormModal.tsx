import { useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { categoryIcon } from '@/components/shared/CategoryIcon';
import { useDataStore } from '@/stores/dataStore';
import { toast } from '@/stores/uiStore';
import { cn } from '@/utils/cn';
import type { Category } from '@/types';

const categorySchema = z.object({
  name: z.string().min(1, 'Nama kategori wajib diisi.'),
  description: z.string().optional(),
  icon: z.string().min(1),
  color: z.string().min(1),
  isActive: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

const ICON_OPTIONS = [
  'cup-soda',
  'utensils',
  'cookie',
  'shopping-basket',
  'cigarette',
  'sparkles',
  'home',
  'tag',
];

const COLOR_OPTIONS = [
  '#2563EB',
  '#F97316',
  '#F59E0B',
  '#16A34A',
  '#DC2626',
  '#8B5CF6',
  '#14B8A6',
  '#EC4899',
];

export interface CategoryFormModalProps {
  open: boolean;
  onClose: () => void;
  category?: Category | null;
}

export function CategoryFormModal({ open, onClose, category }: CategoryFormModalProps) {
  const addCategory = useDataStore((s) => s.addCategory);
  const updateCategory = useDataStore((s) => s.updateCategory);

  const defaults = useMemo<CategoryFormValues>(
    () => ({
      name: category?.name ?? '',
      description: category?.description ?? '',
      icon: category?.icon ?? 'tag',
      color: category?.color ?? '#2563EB',
      isActive: category?.isActive ?? true,
    }),
    [category],
  );

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (open) reset(defaults);
  }, [open, defaults, reset]);

  const watchColor = watch('color');
  const watchIcon = watch('icon');

  const onSubmit = handleSubmit(async (values) => {
    const payload = { ...values, description: values.description ?? '' };
    const result = category
      ? updateCategory(category.id, payload)
      : addCategory(payload);
    if (!result.ok) {
      toast(result.error ?? 'Gagal menyimpan kategori.', 'error');
      return;
    }
    toast(category ? 'Kategori diperbarui.' : 'Kategori ditambahkan.', 'success');
    onClose();
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={category ? 'Edit Kategori' : 'Tambah Kategori'}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" form="category-form" loading={isSubmitting}>
            {category ? 'Simpan Perubahan' : 'Tambah Kategori'}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Nama Kategori *"
          error={errors.name?.message}
          {...register('name')}
          placeholder="Contoh: Minuman"
        />
        <Input
          label="Deskripsi"
          error={errors.description?.message}
          {...register('description')}
          placeholder="Deskripsi singkat kategori"
        />

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Ikon</span>
          <div className="flex flex-wrap gap-2">
            {ICON_OPTIONS.map((icon) => {
              const Icon = categoryIcon(icon);
              return (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setValue('icon', icon)}
                  aria-label={`Ikon ${icon}`}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-lg border transition-colors',
                    watchIcon === icon
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-border text-slate-500 hover:bg-slate-50',
                  )}
                >
                  <Icon className="h-5 w-5" />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Warna</span>
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_OPTIONS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setValue('color', color)}
                aria-label={`Warna ${color}`}
                className={cn(
                  'h-8 w-8 rounded-full border-2 transition-transform',
                  watchColor === color ? 'scale-110 border-slate-800' : 'border-transparent',
                )}
                style={{ backgroundColor: color }}
              />
            ))}
            <input
              type="color"
              value={watchColor}
              onChange={(e) => setValue('color', e.target.value)}
              className="h-8 w-8 cursor-pointer rounded border border-border"
              aria-label="Pilih warna kustom"
            />
          </div>
        </div>

        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Switch checked={field.value} onChange={field.onChange} label="Kategori aktif" />
          )}
        />
      </form>
    </Modal>
  );
}
