import { cn } from '../../lib/cn';

const variants = {
  running: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  online: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  stopped: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30',
  errored: 'bg-red-500/15 text-red-400 border-red-500/30',
  error: 'bg-red-500/15 text-red-400 border-red-500/30',
  created: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  unknown: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
};

const dotColors = {
  running: 'bg-emerald-400',
  online: 'bg-emerald-400',
  stopped: 'bg-zinc-400',
  errored: 'bg-red-400',
  error: 'bg-red-400',
  created: 'bg-blue-400',
  unknown: 'bg-yellow-400',
};

export default function StatusBadge({ status = 'unknown', className }) {
  const key = status.toLowerCase();
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border',
      variants[key] || variants.unknown,
      className
    )}>
      <span className={cn('w-1.5 h-1.5 rounded-full animate-pulse', dotColors[key] || dotColors.unknown)} />
      {status}
    </span>
  );
}
