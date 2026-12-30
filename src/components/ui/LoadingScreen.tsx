import { Loader2 } from 'lucide-react';

export function LoadingScreen({ label = 'Loading your workspace...' }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-slate-500 dark:text-slate-400"
    >
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
