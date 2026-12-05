import { Menu, CalendarDays } from 'lucide-react';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCurrentUser } from '@/stores/authStore';
import { ROLE_LABELS } from '@/utils/constants';
import { formatDate } from '@/utils/format';

export function Header() {
  const toggleSidebar = useSettingsStore((s) => s.toggleSidebar);
  const user = useCurrentUser();
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Buka menu"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Breadcrumb />
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-1.5 text-sm text-text-secondary sm:flex">
          <CalendarDays className="h-4 w-4" />
          {formatDate(new Date())}
        </div>
        {user && (
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-text-primary">{user.name}</p>
              <p className="text-xs text-text-secondary">{ROLE_LABELS[user.role]}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
