import { useLocation, Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { NAV_ITEMS } from '@/routes/meta';

export function Breadcrumb() {
  const { pathname } = useLocation();
  if (pathname === '/login') return null;
  const current = NAV_ITEMS.find(
    (n) => n.path === pathname || (n.path !== '/' && pathname.startsWith(n.path)),
  );
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
      <Link to="/" className="text-text-secondary transition-colors hover:text-primary-600">
        Home
      </Link>
      {current && (
        <>
          <ChevronRight className="h-4 w-4 text-slate-300" />
          <span className="font-medium text-text-primary">{current.label}</span>
        </>
      )}
    </nav>
  );
}
