'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type NavItem = {
  label: string;
  href: string | null;
};

function isActivePath(pathname: string, href: string | null): boolean {
  if (!href) return false;
  if (href === '/warga' || href === '/admin' || href === '/petugas') {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavIcon({ label }: { label: string }) {
  const lower = label.toLowerCase();
  if (lower.includes('dasbor')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden="true">
        <rect width="7" height="9" x="3" y="3" rx="2" />
        <rect width="7" height="5" x="14" y="3" rx="2" />
        <rect width="7" height="9" x="14" y="12" rx="2" />
        <rect width="7" height="5" x="3" y="16" rx="2" />
      </svg>
    );
  }
  if (lower.includes('domisili')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (lower.includes('aduan') || lower.includes('laporan')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M16 13H8" />
        <path d="M16 17H8" />
      </svg>
    );
  }
  if (lower.includes('notifikasi')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
    );
  }
  if (lower.includes('panduan')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <path d="M12 17h.01" />
      </svg>
    );
  }
  if (lower.includes('profil')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M20 21a8 8 0 0 0-16 0" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M3 21h18" />
      <path d="M5 21V7l8-4v18" />
      <path d="M19 21V11l-6-4" />
    </svg>
  );
}

export function DashboardNav({
  nav,
  variant,
}: {
  nav: NavItem[];
  variant: 'topbar' | 'sidebar' | 'mobile';
}) {
  const pathname = usePathname();

  if (variant === 'sidebar') {
    return (
      <nav className="space-y-1.5" aria-label="Menu utama">
        {nav.map((item) => {
          const active = isActivePath(pathname, item.href);
          if (!item.href) {
            return (
              <span
                key={item.label}
                className="flex items-center justify-between gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium text-blue-200/45"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/5 text-blue-200/45">
                    <NavIcon label={item.label} />
                  </span>
                  <span>{item.label}</span>
                </span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px]">Segera</span>
              </span>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? 'bg-white/18 text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)] ring-1 ring-white/25 backdrop-blur-md'
                  : 'text-blue-100/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-[#FBBF24] text-[#0B1E47]' : 'bg-white/10 text-blue-100'
                }`}
              >
                <NavIcon label={item.label} />
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  if (variant === 'mobile') {
    return (
      <nav
        className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
        aria-label="Menu navigasi"
      >
        {nav.map((item) => {
          const active = isActivePath(pathname, item.href);
          if (!item.href) return null;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'bg-navy text-white shadow-sm'
                  : 'bg-white/80 text-secondary hover:bg-white hover:text-ink border border-slate-200/70'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
      {nav.map((item) => {
        const active = isActivePath(pathname, item.href);
        if (!item.href) {
          return (
            <span key={item.label} className="px-3 py-1.5 text-xs font-medium text-muted/60">
              {item.label}
            </span>
          );
        }
        return (
          <Link
            key={item.label}
            href={item.href}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all lg:text-[13px] ${
              active
                ? 'bg-blue-50 text-brand shadow-xs ring-1 ring-blue-200/80'
                : 'text-secondary hover:bg-slate-100/80 hover:text-ink'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
