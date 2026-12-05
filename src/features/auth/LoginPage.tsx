import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Lock, Store, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore, useCurrentUser } from '@/stores/authStore';
import { defaultHomeFor } from '@/routes/meta';
import { toast } from '@/stores/uiStore';
import { MOCK_USERS } from '@/mock-data/users';

interface LoginForm {
  username: string;
  password: string;
}

const HINTS = [
  { username: 'owner', password: 'owner123', role: 'Pemilik' },
  { username: 'admin', password: 'admin123', role: 'Admin' },
  { username: 'kasir', password: 'kasir123', role: 'Kasir' },
];

export function LoginPage() {
  const user = useCurrentUser();
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ defaultValues: { username: '', password: '' } });

  if (user) return <Navigate to="/" replace />;

  const onSubmit = handleSubmit(async (values) => {
    const result = login(values.username, values.password);
    if (!result.ok) {
      toast(result.error ?? 'Login gagal.', 'error');
      return;
    }
    toast(`Selamat datang, ${result.data?.name}!`, 'success');
    navigate(defaultHomeFor(result.data?.role ?? 'owner'), { replace: true });
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white">
            <Store className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">SimplePOS</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Masuk untuk memulai transaksi kasir
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-card"
        >
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-slate-700">
              Username
            </label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="username"
                autoComplete="username"
                className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm focus:border-primary-600 focus:ring-2 focus:ring-primary-100"
                placeholder="Masukkan username"
                {...register('username', { required: 'Username wajib diisi.' })}
              />
            </div>
            {errors.username && (
              <p className="mt-1 text-xs text-danger">{errors.username.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-10 text-sm focus:border-primary-600 focus:ring-2 focus:ring-primary-100"
                placeholder="Masukkan password"
                {...register('password', { required: 'Password wajib diisi.' })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-danger">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" loading={isSubmitting}>
            Masuk
          </Button>
        </form>

        <div className="mt-4 rounded-xl border border-border bg-surface p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Akun demo
          </p>
          <div className="grid gap-2">
            {HINTS.map((h) => (
              <button
                key={h.username}
                type="button"
                onClick={() => {
                  setValue('username', h.username);
                  setValue('password', h.password);
                }}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-sm transition-colors hover:border-primary-600 hover:bg-primary-50"
              >
                <span className="font-medium text-slate-700">{h.role}</span>
                <span className="text-xs text-text-secondary">
                  {h.username} / {h.password}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-text-secondary">
            Autentikasi ini hanya simulasi frontend, bukan keamanan produksi.
          </p>
        </div>
        <p className="mt-4 text-center text-xs text-text-secondary">
          Demo pengguna: {MOCK_USERS.map((u) => u.username).join(', ')}
        </p>
      </div>
    </div>
  );
}
