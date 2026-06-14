import { useNavigate } from 'react-router-dom';
import { FolderKanban, Plus, Activity, Server, AlertCircle, RefreshCw } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';
import ActionButton from '../components/common/ActionButton';
import { SkeletonCard } from '../components/common/SkeletonLoader';
import ErrorState from '../components/common/ErrorState';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data: projects, isLoading, error, refetch } = useProjects();

  const stats = projects ? {
    total: projects.length,
    online: projects.filter((p) => p.status === 'running' || p.status === 'online').length,
    stopped: projects.filter((p) => p.status === 'stopped').length,
    errored: projects.filter((p) => p.status === 'errored' || p.status === 'error').length,
  } : { total: 0, online: 0, stopped: 0, errored: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-zinc-100">Dashboard</h2>
          <p className="text-sm text-zinc-500 mt-0.5">Overview sistem Anda</p>
        </div>
        <div className="flex items-center gap-2">
          <ActionButton variant="ghost" size="sm" icon={RefreshCw} onClick={() => refetch()}>
            Refresh
          </ActionButton>
          <ActionButton variant="primary" size="sm" icon={Plus} onClick={() => navigate('/projects/new')}>
            New Project
          </ActionButton>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={FolderKanban} label="Total Projects" value={stats.total} color="violet" loading={isLoading} />
        <StatsCard icon={Activity} label="Online" value={stats.online} color="emerald" loading={isLoading} />
        <StatsCard icon={Server} label="Stopped" value={stats.stopped} color="zinc" loading={isLoading} />
        <StatsCard icon={AlertCircle} label="Errored" value={stats.errored} color="red" loading={isLoading} />
      </div>

      {/* Recent Projects */}
      <div>
        <h3 className="text-sm font-medium text-zinc-400 mb-3">Recent Projects</h3>
        {isLoading ? (
          <SkeletonCard count={3} />
        ) : error ? (
          <ErrorState message={error.message} onRetry={refetch} />
        ) : projects?.length > 0 ? (
          <div className="space-y-2">
            {projects.slice(0, 5).map((p) => (
              <div
                key={p.id}
                onClick={() => navigate(`/projects/${p.slug}`)}
                className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:border-zinc-700 cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center">
                    <FolderKanban className="w-4 h-4 text-violet-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-200 truncate group-hover:text-violet-300 transition-colors">{p.name}</p>
                    <p className="text-xs text-zinc-600 font-mono">{p.slug}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  p.status === 'running' || p.status === 'online'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : p.status === 'errored' || p.status === 'error'
                    ? 'bg-red-500/15 text-red-400'
                    : 'bg-zinc-500/15 text-zinc-400'
                }`}>
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-zinc-600">
            <FolderKanban className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Belum ada project</p>
            <ActionButton variant="primary" size="sm" icon={Plus} onClick={() => navigate('/projects/new')} className="mt-3">
              Buat Project Pertama
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  );
}

function StatsCard({ icon: Icon, label, value, color, loading }) {
  const colors = {
    violet: 'from-violet-500/20 to-violet-500/5 border-violet-500/20 text-violet-400',
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20 text-emerald-400',
    zinc: 'from-zinc-500/20 to-zinc-500/5 border-zinc-500/20 text-zinc-400',
    red: 'from-red-500/20 to-red-500/5 border-red-500/20 text-red-400',
  };

  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-4`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4" />
        <span className="text-xs font-medium opacity-80">{label}</span>
      </div>
      {loading ? (
        <div className="h-8 bg-zinc-800 rounded animate-pulse w-12" />
      ) : (
        <p className="text-2xl font-bold text-zinc-100">{value}</p>
      )}
    </div>
  );
}
