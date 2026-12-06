export function AuthFormSkeleton() {
  return (
    <div className="w-full animate-pulse space-y-4" aria-hidden="true">
      <div className="space-y-1.5">
        <div className="h-4 w-16 rounded-full bg-slate-200" />
        <div className="h-12 w-full rounded-2xl border border-slate-200 bg-white/80" />
      </div>
      <div className="space-y-1.5">
        <div className="h-4 w-24 rounded-full bg-slate-200" />
        <div className="h-12 w-full rounded-2xl border border-slate-200 bg-white/80" />
      </div>
      <div className="h-12 w-full rounded-full bg-slate-200" />
    </div>
  );
}
