import { useNavigate } from 'react-router-dom';
import { Folder, ArrowRight } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { cn } from '../../lib/cn';

export default function ProjectCard({ project }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/projects/${project.slug}`)}
      className={cn(
        'group relative bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 cursor-pointer',
        'hover:border-violet-500/30 hover:bg-zinc-900/80 transition-all duration-300',
        'hover:shadow-lg hover:shadow-violet-500/5'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/20 flex items-center justify-center">
            <Folder className="w-5 h-5 text-violet-400" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-zinc-100 truncate group-hover:text-violet-300 transition-colors">
              {project.name}
            </h3>
            <p className="text-xs text-zinc-500 font-mono truncate">{project.slug}</p>
          </div>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* Description */}
      {project.description && (
        <p className="mt-3 text-sm text-zinc-500 line-clamp-2">{project.description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-800/50">
        <span className="text-xs text-zinc-600 font-mono">{project.pm2_name}</span>
        <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-violet-400 group-hover:translate-x-1 transition-all" />
      </div>
    </div>
  );
}
