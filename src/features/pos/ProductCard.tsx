import { Plus } from 'lucide-react';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils/money';
import { cn } from '@/utils/cn';

export interface ProductCardProps {
  product: Product;
  categoryColor?: string;
  disabled?: boolean;
  onClick: (product: Product) => void;
}

export function ProductCard({ product, categoryColor, disabled, onClick }: ProductCardProps) {
  const outOfStock = product.stock <= 0;
  const inactive = !product.isActive;
  const isDisabled = disabled || outOfStock || inactive;
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => onClick(product)}
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-border bg-surface text-left shadow-card transition-all',
        isDisabled
          ? 'cursor-not-allowed opacity-60'
          : 'hover:-translate-y-0.5 hover:border-primary-600 hover:shadow-md',
      )}
      title={
        inactive
          ? `${product.name} nonaktif`
          : outOfStock
            ? `${product.name} stok habis`
            : `Tambahkan ${product.name}`
      }
    >
      <div
        className="flex h-20 items-center justify-center"
        style={{ backgroundColor: `${categoryColor ?? '#E2E8F0'}1A` }}
      >
        <span className="text-2xl font-bold" style={{ color: categoryColor ?? '#94A3B8' }}>
          {product.name.charAt(0).toUpperCase()}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="line-clamp-2 text-sm font-medium text-text-primary">{product.name}</p>
        <p className="mt-0.5 text-xs text-text-secondary">{product.sku}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm font-bold text-primary-700">
            {formatCurrency(product.sellingPrice)}
          </span>
          <span
            className={cn(
              'text-xs font-medium',
              outOfStock ? 'text-danger' : product.stock <= product.minStock ? 'text-warning' : 'text-text-secondary',
            )}
          >
            {inactive ? 'Nonaktif' : outOfStock ? 'Habis' : `Stok ${product.stock}`}
          </span>
        </div>
      </div>
      {!isDisabled && (
        <div className="flex items-center justify-center gap-1.5 border-t border-border bg-slate-50 py-1.5 text-xs font-medium text-primary-600 opacity-0 transition-opacity group-hover:opacity-100">
          <Plus className="h-3.5 w-3.5" /> Tambahkan
        </div>
      )}
    </button>
  );
}
