type TimelineStep = {
  label: string;
  done: boolean;
};

export function ActivationTimeline({ steps }: { steps: TimelineStep[] }) {
  const doneCount = steps.filter((s) => s.done).length;
  const percent = Math.round((doneCount / steps.length) * 100);

  return (
    <section className="sigap-glass-card rounded-[28px] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold tracking-tight text-ink">Langkah mengaktifkan akun</h2>
          <p className="mt-0.5 text-xs text-muted">
            Selesaikan verifikasi domisili agar dapat mengirim aduan dan mendukung laporan warga.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3.5 py-1 text-xs font-bold text-brand tabular-nums">
          {doneCount} dari {steps.length} selesai · {percent}%
        </span>
      </div>

      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 p-0.5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#0B1E47] via-[#1D4ED8] to-[#F5B731] transition-all duration-700"
          style={{ width: `${Math.max(percent, 6)}%` }}
        />
      </div>

      <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {steps.map((step, index) => (
          <li
            key={step.label}
            className={`flex flex-col items-center rounded-2xl border p-3.5 text-center transition-colors ${
              step.done
                ? 'border-blue-200/80 bg-blue-50/55'
                : 'border-slate-200/70 bg-white/60'
            }`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all ${
                step.done
                  ? 'bg-gradient-to-br from-[#0B1E47] to-[#1D4ED8] text-white shadow-sm shadow-blue-900/20'
                  : 'border-2 border-slate-200 bg-white text-muted'
              }`}
              aria-hidden="true"
            >
              {step.done ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : (
                index + 1
              )}
            </span>
            <span
              className={`mt-2.5 text-[11px] leading-snug sm:text-xs ${
                step.done ? 'font-semibold text-ink' : 'font-medium text-muted'
              }`}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
