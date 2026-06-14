import { cn } from '../../lib/cn';

export default function SkeletonLoader({ className, count = 1 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn('animate-pulse bg-zinc-800 rounded-lg h-12', className)} />
      ))}
    </div>
  );
}

export function SkeletonCard({ count = 3 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-5 space-y-3">
          <div className="h-5 bg-zinc-700 rounded w-2/3" />
          <div className="h-4 bg-zinc-700/60 rounded w-full" />
          <div className="h-4 bg-zinc-700/60 rounded w-1/2" />
          <div className="flex justify-between items-center pt-2">
            <div className="h-6 bg-zinc-700 rounded-full w-16" />
            <div className="h-8 bg-zinc-700 rounded-lg w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}
