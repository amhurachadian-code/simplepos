import { cn } from '@/utils/cn';
import { categoryIcon } from '@/components/shared/CategoryIcon';

export interface ProductImageProps {
  image?: string | null;
  name: string;
  color?: string;
  className?: string;
}

export function ProductImage({ image, name, color = '#E2E8F0', className }: ProductImageProps) {
  if (image) {
    return (
      <img
        src={image}
        alt={name}
        className={cn('object-cover', className)}
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none';
        }}
      />
    );
  }
  const Icon = categoryIcon();
  return (
    <div
      className={cn('flex items-center justify-center', className)}
      style={{ backgroundColor: `${color}22`, color }}
      aria-hidden
    >
      <Icon className="h-6 w-6" />
    </div>
  );
}
