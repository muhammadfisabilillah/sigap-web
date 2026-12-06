export function PageSkeleton() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="mx-auto mt-3 h-16 w-[calc(100%-1.5rem)] max-w-7xl rounded-full border border-white/80 bg-white/70 backdrop-blur-xl" />
      <div className="mx-auto w-full max-w-7xl flex-1 animate-pulse px-4 py-6 sm:px-6 sm:py-8">
        <div className="h-40 rounded-[28px] bg-blue-950/15" />
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-[24px] border border-white/80 bg-white/75" />
          <div className="h-28 rounded-[24px] border border-white/80 bg-white/75" />
          <div className="h-28 rounded-[24px] border border-white/80 bg-white/75" />
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="h-44 rounded-[24px] border border-white/80 bg-white/75" />
          <div className="h-44 rounded-[24px] border border-white/80 bg-white/75" />
        </div>
      </div>
    </div>
  );
}
