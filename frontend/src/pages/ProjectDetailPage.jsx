import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useProjectDetail } from '../hooks/useProjectDetail';
import OverviewTab from '../components/projects/tabs/OverviewTab';
import FilesTab from '../components/projects/tabs/FilesTab';
import CommandsTab from '../components/projects/tabs/CommandsTab';
import SettingsTab from '../components/projects/tabs/SettingsTab';
import ErrorState from '../components/common/ErrorState';
import SkeletonLoader from '../components/common/SkeletonLoader';
import StatusBadge from '../components/common/StatusBadge';
import { cn } from '../lib/cn';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'files', label: 'Files' },
  { key: 'commands', label: 'Commands' },
  { key: 'settings', label: 'Settings' },
];

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [commandLoading, setCommandLoading] = useState(null);

  const { project, pm2Status, updateProject, deleteProject, runCommand } = useProjectDetail(slug);

  const handleRunCommand = async (commandKey) => {
    setCommandLoading(commandKey);
    try {
      await runCommand.mutateAsync(commandKey);
    } catch {
      // Error handled by TanStack Query
    } finally {
      setCommandLoading(null);
    }
  };

  if (project.isLoading) {
    return <SkeletonLoader count={6} className="h-16" />;
  }

  if (project.error) {
    return <ErrorState message={project.error.message} onRetry={project.refetch} />;
  }

  const proj = project.data;
  const pm2 = pm2Status.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/projects')}
            className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Projects
          </button>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-zinc-100">{proj?.name}</h2>
            <StatusBadge status={pm2?.pm2_env?.status || pm2?.status || proj?.status || 'unknown'} />
          </div>
          {proj?.description && (
            <p className="text-sm text-zinc-500 mt-1">{proj.description}</p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-zinc-800 overflow-x-auto">
        <div className="flex gap-0.5 min-w-max">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-4 py-2.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap',
                activeTab === tab.key
                  ? 'border-violet-500 text-violet-400'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && (
          <OverviewTab
            project={proj}
            pm2Status={pm2}
            onRunCommand={handleRunCommand}
            commandLoading={commandLoading}
          />
        )}
        {activeTab === 'files' && <FilesTab slug={slug} />}
        {activeTab === 'commands' && <CommandsTab slug={slug} onRunCommand={handleRunCommand} />}
        {activeTab === 'settings' && (
          <SettingsTab
            project={proj}
            onUpdate={(data) => updateProject.mutateAsync(data)}
            onDelete={() => deleteProject.mutateAsync()}
            updating={updateProject.isPending}
            deleting={deleteProject.isPending}
          />
        )}
      </div>
    </div>
  );
}
