import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'Tidak ada data', message, icon: Icon = Inbox, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-zinc-800 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-zinc-500" />
      </div>
      <h3 className="text-lg font-medium text-zinc-300">{title}</h3>
      {message && <p className="mt-1 text-sm text-zinc-500 max-w-sm">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
