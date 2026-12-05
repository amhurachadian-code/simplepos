import { useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ImagePlus, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { useDataStore } from '@/stores/dataStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { toast } from '@/stores/uiStore';
import type { Product } from '@/types';

const productSchema = z.object({
  name: z.string().min(1, 'Nama produk wajib diisi.'),
  sku: z.string().min(1, 'SKU wajib diisi.'),
  categoryId: z.string().min(1, 'Kategori wajib dipilih.'),
  purchasePrice: z
    .number()
    .finite('Harga beli harus angka.')
    .nullable(),
  sellingPrice: z
    .number()
    .finite('Harga jual harus angka.')
    .min(1, 'Harga jual harus lebih dari nol.'),
  stock: z.number().finite('Stok harus angka.').min(0, 'Stok tidak boleh negatif.'),
  minStock: z.number().finite('Stok minimum harus angka.').min(0, 'Stok minimum tidak boleh negatif.'),
  unit: z.string().min(1, 'Satuan wajib diisi.'),
  barcode: z.string().optional(),
  image: z.string().optional(),
  isActive: z.boolean(),
});

type ProductFormValues = z.infer<typeof productSchema>;

/** Normalisasi input numerik: kosong/NaN -> nilai aman (0 atau null). */
function numField(fallback: number | null) {
  return (v: unknown) => {
    if (v === '' || v === undefined || v === null) return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
}

export interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
}

export function ProductFormModal({ open, onClose, product }: ProductFormModalProps) {
  const categories = useDataStore((s) => s.categories);
  const addProduct = useDataStore((s) => s.addProduct);
  const updateProduct = useDataStore((s) => s.updateProduct);
  const currency = useSettingsStore((s) => s.settings.transaction.currency);

  const defaults = useMemo<ProductFormValues>(
    () => ({
      name: product?.name ?? '',
      sku: product?.sku ?? '',
      categoryId: product?.categoryId ?? '',
      purchasePrice: product?.purchasePrice ?? null,
      sellingPrice: product?.sellingPrice ?? 0,
      stock: product?.stock ?? 0,
      minStock: product?.minStock ?? 0,
      unit: product?.unit ?? 'pcs',
      barcode: product?.barcode ?? '',
      image: product?.image ?? '',
      isActive: product?.isActive ?? true,
    }),
    [product],
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (open) reset(defaults);
  }, [open, defaults, reset]);

  const watchImage = watch('image');

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      ...values,
      sku: values.sku.trim(),
      name: values.name.trim(),
      unit: values.unit.trim(),
      barcode: values.barcode?.trim() || null,
      image: values.image?.trim() || null,
    };
    const result = product ? updateProduct(product.id, payload) : addProduct(payload);
    if (!result.ok) {
      toast(result.error ?? 'Gagal menyimpan produk.', 'error');
      return;
    }
    toast(product ? 'Produk diperbarui.' : 'Produk ditambahkan.', 'success');
    onClose();
  });

  const handleImageFile = (file?: File) => {
    if (!file) return;
    if (file.size > 300 * 1024) {
      toast('Ukuran gambar maksimal 300 KB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setValue('image', String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Edit Produk' : 'Tambah Produk'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" form="product-form" loading={isSubmitting}>
            {product ? 'Simpan Perubahan' : 'Tambah Produk'}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Nama Produk *"
            error={errors.name?.message}
            {...register('name')}
            placeholder="Contoh: Air Mineral 600ml"
          />
          <Input
            label="SKU *"
            error={errors.sku?.message}
            {...register('sku')}
            placeholder="SKU001"
          />
          <Select
            label="Kategori *"
            error={errors.categoryId?.message}
            options={[
              { value: '', label: 'Pilih kategori' },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
            {...register('categoryId')}
          />
          <Input
            label="Satuan *"
            error={errors.unit?.message}
            {...register('unit')}
            placeholder="pcs / botol / box"
          />
          <Input
            label={`Harga Jual (${currency}) *`}
            type="number"
            error={errors.sellingPrice?.message}
            {...register('sellingPrice', { setValueAs: numField(0) })}
            placeholder="0"
          />
          <Input
            label={`Harga Beli (${currency})`}
            type="number"
            error={errors.purchasePrice?.message}
            {...register('purchasePrice', { setValueAs: numField(null) })}
            placeholder="Opsional"
          />
          <Input
            label="Stok *"
            type="number"
            error={errors.stock?.message}
            {...register('stock', { setValueAs: numField(0) })}
            placeholder="0"
          />
          <Input
            label="Stok Minimum *"
            type="number"
            error={errors.minStock?.message}
            {...register('minStock', { setValueAs: numField(0) })}
            placeholder="0"
          />
        </div>

        <Input
          label="Barcode"
          error={errors.barcode?.message}
          {...register('barcode')}
          placeholder="899000001001"
          hint="Kosongkan jika tidak ada barcode."
        />

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Gambar Produk</span>
          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border px-3 py-2 text-sm text-slate-600 hover:border-primary-600 hover:bg-primary-50">
              <ImagePlus className="h-4 w-4" />
              Unggah gambar
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageFile(e.target.files?.[0])}
              />
            </label>
            {watchImage && (
              <div className="flex items-center gap-2">
                <img
                  src={watchImage}
                  alt="Preview"
                  className="h-10 w-10 rounded-lg border border-border object-cover"
                />
                <button
                  type="button"
                  onClick={() => setValue('image', '')}
                  className="rounded p-1 text-slate-400 hover:text-danger"
                  aria-label="Hapus gambar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <span className="text-xs text-text-secondary">Maks 300 KB</span>
          </div>
        </div>

        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onChange={field.onChange}
              label="Produk aktif (dapat dijual)"
            />
          )}
        />
      </form>
    </Modal>
  );
}
