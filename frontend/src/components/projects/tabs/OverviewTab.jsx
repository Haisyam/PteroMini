import { Activity, Clock, Cpu, MemoryStick, RefreshCw, Play, Square, RotateCw, Radio } from 'lucide-react';
import StatusBadge from '../../common/StatusBadge';
import ActionButton from '../../common/ActionButton';
import ConfirmDialog from '../../common/ConfirmDialog';
import LogViewer from '../../logs/LogViewer';
import { getLogs, streamLogs } from '../../../services/logService';
import { useState, useEffect, useRef } from 'react';

export default function OverviewTab({ project, pm2Status, onRunCommand, commandLoading }) {
  const [confirmAction, setConfirmAction] = useState(null);
  const [logs, setLogs] = useState('');
  const [streaming, setStreaming] = useState(false);
  const streamRef = useRef(null);

  const status = pm2Status?.pm2_env?.status || pm2Status?.status || 'unknown';
  const uptime = pm2Status?.pm2_env?.pm_uptime;
  const restarts = pm2Status?.pm2_env?.restart_time;
  const memory = pm2Status?.monit?.memory;
  const cpu = pm2Status?.monit?.cpu;

  const handleAction = (action) => {
    if (action === 'stop' || action === 'restart' || action === 'delete') {
      setConfirmAction(action);
    } else {
      onRunCommand?.(action);
    }
  };

  const confirmLabels = {
    stop: { title: 'Stop Process?', msg: 'Process PM2 akan dihentikan.' },
    restart: { title: 'Restart Process?', msg: 'Process PM2 akan di-restart.' },
    delete: { title: 'Delete Process?', msg: 'Process PM2 akan dihapus dari daftar PM2.' },
  };

  useEffect(() => {
    if (!project?.slug) return;
    const fetchLogs = async () => {
      try {
        const res = await getLogs(project.slug, 200);
        if (res.success) {
          setLogs(res.data?.logs || '');
        }
      } catch {
        // Error handled silently
      }
    };
    fetchLogs();

    // Auto stream logs
    const es = streamLogs(
      project.slug,
      (data) => {
        if (data.data) {
          setLogs((prev) => prev + '\n' + data.data);
        }
      },
      () => setStreaming(false)
    );
    streamRef.current = es;
    setStreaming(true);

    return () => {
      if (streamRef.current) {
        streamRef.current.close();
      }
    };
  }, [project?.slug]);

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Auto-Live Logs */}
        <div className="lg:col-span-2 flex flex-col">
          <LogViewer
            logs={logs}
            streaming={streaming}
            onClear={() => setLogs('')}
          />
        </div>

        {/* Right: Status Cards */}
        <div className="space-y-4">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
              <Activity className="w-3.5 h-3.5" /> Status
            </div>
            <StatusBadge status={status} />
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
              <Clock className="w-3.5 h-3.5" /> Uptime
            </div>
            <p className="text-lg font-semibold text-zinc-200">
              {uptime ? formatUptime(Date.now() - uptime) : '—'}
            </p>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
              <MemoryStick className="w-3.5 h-3.5" /> Memory
            </div>
            <p className="text-lg font-semibold text-zinc-200">
              {memory ? `${(memory / 1024 / 1024).toFixed(1)} MB` : '—'}
            </p>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
              <Cpu className="w-3.5 h-3.5" /> CPU
            </div>
            <p className="text-lg font-semibold text-zinc-200">
              {cpu !== undefined && cpu !== null ? `${cpu}%` : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* PM2 Actions */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
        <h3 className="text-sm font-medium text-zinc-400 mb-3">PM2 Actions</h3>
        <div className="flex flex-wrap gap-3">
          <ActionButton
            variant="success"
            icon={Play}
            onClick={() => handleAction('start')}
            loading={commandLoading === 'start'}
            disabled={!!commandLoading}
          >
            Start
          </ActionButton>
          <ActionButton
            variant="secondary"
            icon={Square}
            onClick={() => handleAction('stop')}
            loading={commandLoading === 'stop'}
            disabled={!!commandLoading}
          >
            Stop
          </ActionButton>
          <ActionButton
            variant="primary"
            icon={RotateCw}
            onClick={() => handleAction('restart')}
            loading={commandLoading === 'restart'}
            disabled={!!commandLoading}
          >
            Restart
          </ActionButton>
        </div>
      </div>

      {/* Project Info */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
        <h3 className="text-sm font-medium text-zinc-400 mb-3">Project Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-zinc-600">Name:</span>
            <span className="ml-2 text-zinc-200">{project?.name}</span>
          </div>
          <div>
            <span className="text-zinc-600">Slug:</span>
            <span className="ml-2 text-zinc-200 font-mono">{project?.slug}</span>
          </div>
          <div>
            <span className="text-zinc-600">PM2 Name:</span>
            <span className="ml-2 text-zinc-200 font-mono">{project?.pm2_name}</span>
          </div>
          <div>
            <span className="text-zinc-600">Entry Point:</span>
            <span className="ml-2 text-zinc-200 font-mono">{project?.entry_point || 'server.js'}</span>
          </div>
          {project?.description && (
            <div className="sm:col-span-2">
              <span className="text-zinc-600">Description:</span>
              <span className="ml-2 text-zinc-300">{project.description}</span>
            </div>
          )}
          <div>
            <span className="text-zinc-600">Restarts:</span>
            <span className="ml-2 text-zinc-200">{restarts ?? '—'}</span>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => { onRunCommand?.(confirmAction); setConfirmAction(null); }}
        title={confirmLabels[confirmAction]?.title || 'Konfirmasi'}
        message={confirmLabels[confirmAction]?.msg || 'Lanjutkan?'}
        confirmText="Ya, Lanjutkan"
        loading={!!commandLoading}
      />
    </div>
  );
}

function formatUptime(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${seconds}s`;
}
