import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md">
        <EmptyState
          icon={Compass}
          title="Halaman tidak ditemukan"
          description="Halaman yang Anda cari tidak tersedia atau telah dipindahkan."
        />
        <div className="mt-4 flex justify-center">
          <Link to="/">
            <Button variant="outline">Kembali ke Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
