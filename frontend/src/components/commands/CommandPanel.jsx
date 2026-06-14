import { useState } from 'react';
import { Download, Hammer, Play, Square, RefreshCw, Trash2, Loader2 } from 'lucide-react';
import ActionButton from '../common/ActionButton';
import ConfirmDialog from '../common/ConfirmDialog';
import { AVAILABLE_COMMANDS } from '../../services/commandService';

const iconMap = {
  Download, Hammer, Play, Square, RefreshCw, Trash2,
};

/**
 * Command panel - hanya menampilkan command dari whitelist.
 * TIDAK ada input shell bebas.
 * Per CYBERSECURITY_Frontend.md section 8.
 */
export default function CommandPanel({ onRunCommand, runningCommand = null }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingCommand, setPendingCommand] = useState(null);

  const handleClick = (cmd) => {
    if (cmd.confirm) {
      setPendingCommand(cmd);
      setConfirmOpen(true);
    } else {
      onRunCommand?.(cmd.key);
    }
  };

  const handleConfirm = () => {
    if (pendingCommand) {
      onRunCommand?.(pendingCommand.key);
    }
    setConfirmOpen(false);
    setPendingCommand(null);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {AVAILABLE_COMMANDS.map((cmd) => {
          const Icon = iconMap[cmd.icon] || Play;
          const isRunning = runningCommand === cmd.key;

          return (
            <button
              key={cmd.key}
              onClick={() => handleClick(cmd)}
              disabled={!!runningCommand}
              className="flex items-center gap-3 p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:border-zinc-700 hover:bg-zinc-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center group-hover:bg-zinc-700 transition-colors">
                {isRunning ? (
                  <Loader2 className="w-5 h-5 text-violet-400 animate-spin" />
                ) : (
                  <Icon className="w-5 h-5 text-zinc-400 group-hover:text-violet-400 transition-colors" />
                )}
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-zinc-200">{cmd.label}</p>
                <p className="text-xs text-zinc-600">{isRunning ? 'Running...' : `Key: ${cmd.key}`}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Peringatan aksi tercatat */}
      <p className="text-xs text-zinc-600 text-center">
        Semua aksi akan tercatat di audit log backend.
      </p>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => { setConfirmOpen(false); setPendingCommand(null); }}
        onConfirm={handleConfirm}
        title={`Jalankan ${pendingCommand?.label}?`}
        message={`Aksi ini akan menjalankan ${pendingCommand?.label} pada project ini. Aksi akan dicatat di audit log.`}
        confirmText="Ya, Jalankan"
      />
    </div>
  );
}
