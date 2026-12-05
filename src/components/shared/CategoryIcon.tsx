import {
  Cigarette,
  Cookie,
  CupSoda,
  Home,
  Package,
  ShoppingBasket,
  Sparkles,
  Tag,
  Utensils,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  'cup-soda': CupSoda,
  utensils: Utensils,
  cookie: Cookie,
  'shopping-basket': ShoppingBasket,
  cigarette: Cigarette,
  sparkles: Sparkles,
  home: Home,
  tag: Tag,
};

export function categoryIcon(name?: string): LucideIcon {
  return ICONS[name ?? ''] ?? Package;
}
