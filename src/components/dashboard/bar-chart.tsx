import type { ReactNode } from 'react';

export type BarChartItem = {
  label: string;
  value: number;
};

export function BarChart({
  title,
  subtitle,
  items,
  formatValue,
}: {
  title: string;
  subtitle?: string;
  items: BarChartItem[];
  formatValue?: (value: number) => ReactNode;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="sigap-glass-card rounded-[28px] p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-ink">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-muted">{subtitle}</p> : null}
        </div>
        <span className="rounded-full border border-blue-200/70 bg-blue-50/90 px-3 py-1 text-xs font-bold text-brand tabular-nums">
          Total: {total}
        </span>
      </div>

      {total === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
          <p className="text-sm text-muted">Belum ada data untuk ditampilkan.</p>
        </div>
      ) : (
        <ul className="mt-5 space-y-4">
          {items.map((item, idx) => {
            const width = Math.max(6, Math.round((item.value / max) * 100));
            const barGradient =
              idx === 0
                ? 'from-[#0B1E47] via-[#1D4ED8] to-[#3B82F6]'
                : idx === 1
                  ? 'from-[#1D4ED8] to-[#F5B731]'
                  : 'from-[#2563EB] to-[#60A5FA]';
            return (
              <li key={item.label}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-semibold text-ink">{item.label}</span>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-navy tabular-nums">
                    {formatValue ? formatValue(item.value) : item.value}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100/90 p-0.5">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${barGradient} transition-all duration-700`}
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
