import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import ActionButton from '../components/common/ActionButton';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <div className="text-8xl font-bold text-zinc-800 mb-2">404</div>
      <h2 className="text-xl font-semibold text-zinc-300 mb-2">Page Not Found</h2>
      <p className="text-sm text-zinc-500 mb-6 max-w-sm">
        Halaman yang Anda cari tidak ditemukan atau sudah dipindahkan.
      </p>
      <ActionButton variant="primary" icon={Home} onClick={() => navigate('/dashboard')}>
        Kembali ke Dashboard
      </ActionButton>
    </div>
  );
}
