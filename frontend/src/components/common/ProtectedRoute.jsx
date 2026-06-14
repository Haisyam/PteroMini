import { Navigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { hasToken } from '../../lib/auth';
import { Loader2 } from 'lucide-react';

/**
 * Protected route wrapper - redirect ke /login jika belum auth.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated && !hasToken()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
