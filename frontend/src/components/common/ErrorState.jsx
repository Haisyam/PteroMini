import { AlertCircle, RefreshCw } from 'lucide-react';
import ActionButton from './ActionButton';

export default function ErrorState({ title = 'Terjadi Kesalahan', message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mb-4">
        <AlertCircle className="w-7 h-7 text-red-400" />
      </div>
      <h3 className="text-lg font-medium text-zinc-300">{title}</h3>
      {message && <p className="mt-1 text-sm text-zinc-500 max-w-sm">{message}</p>}
      {onRetry && (
        <ActionButton variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry} className="mt-4">
          Coba Lagi
        </ActionButton>
      )}
    </div>
  );
}
