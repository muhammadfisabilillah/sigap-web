import Link from 'next/link';
import type { ReactNode } from 'react';

const TONE_ICON_BG: Record<string, string> = {
  default: 'from-blue-50 to-indigo-100/90 text-brand border-blue-200/70',
  warning: 'from-amber-50 to-orange-100/80 text-amber-600 border-amber-200/70',
  success: 'from-emerald-50 to-teal-100/80 text-emerald-600 border-emerald-200/70',
};

const TONE_DOT: Record<string, string> = {
  default: 'bg-blue-500',
  warning: 'bg-amber-500',
  success: 'bg-emerald-500',
};

function DefaultStatIcon({ tone }: { tone: 'default' | 'warning' | 'success' }) {
  if (tone === 'warning') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15 14" />
      </svg>
    );
  }
  if (tone === 'success') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

type StatCardProps = {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: 'default' | 'warning' | 'success';
  icon?: ReactNode;
};

export function StatCard({ label, value, hint, tone = 'default', icon }: StatCardProps) {
  return (
    <div className="sigap-glass-card sigap-card-hover flex items-start gap-4 rounded-[24px] p-5">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br ${TONE_ICON_BG[tone]}`}
      >
        {icon ?? <DefaultStatIcon tone={tone} />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted">{label}</p>
          <span className={`h-2 w-2 shrink-0 rounded-full ${TONE_DOT[tone]}`} aria-hidden="true" />
        </div>
        <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink tabular-nums sm:text-[26px]">
          {value}
        </p>
        {hint ? <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p> : null}
      </div>
    </div>
  );
}

const MODULE_ICON_STYLE: string[] = [
  'from-blue-50 to-indigo-100/90 text-brand border-blue-200/70',
  'from-amber-50 to-orange-100/80 text-amber-600 border-amber-200/70',
  'from-sky-50 to-blue-100/80 text-sky-700 border-sky-200/70',
  'from-emerald-50 to-teal-100/80 text-emerald-600 border-emerald-200/70',
];

function ModuleIcon({ index }: { index: number }) {
  const mod = index % 4;
  if (mod === 1) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
    );
  }
  if (mod === 2) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M16 13H8" />
      </svg>
    );
  }
  if (mod === 3) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

type ModuleCardProps = {
  title: string;
  description: string;
  href?: string;
  cta?: string;
  badge?: string;
  index?: number;
};

export function ModuleCard({ title, description, href, cta, badge, index = 0 }: ModuleCardProps) {
  const iconStyle = MODULE_ICON_STYLE[index % MODULE_ICON_STYLE.length];

  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br ${iconStyle}`}
        >
          <ModuleIcon index={index} />
        </div>
        {badge ? (
          <span className="rounded-full border border-blue-200/70 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
            {badge}
          </span>
        ) : null}
      </div>

      <h2 className="mt-4 text-base font-bold tracking-tight text-ink">{title}</h2>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-secondary">{description}</p>

      {href ? (
        <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-50/90 px-4 py-1.5 text-xs font-bold text-brand transition-colors group-hover:bg-brand group-hover:text-white">
          {cta ?? 'Buka'}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </span>
      ) : (
        <span className="mt-5 inline-flex w-fit items-center rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-muted">
          Segera tersedia
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group sigap-glass-card sigap-card-hover flex flex-col rounded-[24px] p-5 sm:p-6"
      >
        {inner}
      </Link>
    );
  }

  return (
    <div className="sigap-glass-card flex flex-col rounded-[24px] p-5 opacity-75 sm:p-6">
      {inner}
    </div>
  );
}
