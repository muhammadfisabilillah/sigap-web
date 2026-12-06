import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { SigapLogo } from '@/src/components/brand/sigap-logo';
import { LogoutButton } from '@/src/components/dashboard/logout-button';
import { DashboardNav, type NavItem } from '@/src/components/dashboard/dashboard-nav';
import { InstallPrompt } from '@/src/components/pwa/install-prompt';
import { NotificationBell } from '@/src/components/notifikasi/notification-bell';
import type { SessionUser } from '@/src/lib/auth/session';

const NAV_BY_ROLE: Record<string, NavItem[]> = {
  Warga: [
    { label: 'Dasbor', href: '/warga' },
    { label: 'Laporan Publik', href: '/warga/laporan-publik' },
    { label: 'Aduan Saya', href: '/warga/aduan' },
    { label: 'Domisili', href: '/domisili' },
    { label: 'Panduan', href: '/panduan' },
    { label: 'Profil', href: '/warga/profil' },
  ],
  Admin: [
    { label: 'Dasbor', href: '/admin' },
    { label: 'Verifikasi Domisili', href: '/admin/verifikasi-domisili' },
    { label: 'Kelola Aduan', href: '/admin/aduan' },
    { label: 'Instansi', href: null },
  ],
  Petugas: [
    { label: 'Dasbor', href: '/petugas' },
    { label: 'Aduan Wilayah', href: '/petugas/aduan' },
    { label: 'Verifikasi Domisili', href: '/petugas/verifikasi-domisili' },
  ],
};

const ROLE_LABEL: Record<string, string> = {
  Warga: 'Warga Surabaya',
  Admin: 'Admin Kota',
  Petugas: 'Petugas Kecamatan',
};

function getInitials(nama: string): string {
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

type DashboardShellProps = {
  user: SessionUser;
  title: string;
  subtitle: string;
  children: ReactNode;
  cta?: { label: string; href: string };
};

function HeroBanner({
  user,
  title,
  subtitle,
  cta,
  compact = false,
}: {
  user: SessionUser;
  title: string;
  subtitle: string;
  cta?: { label: string; href: string };
  compact?: boolean;
}) {
  return (
    <section
      className={`relative mb-6 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0B1E47] via-[#112B63] to-[#1D4ED8] shadow-[0_20px_50px_-15px_rgba(11,30,71,0.38)] ${
        compact ? 'p-6 sm:p-7' : 'p-6 sm:p-8'
      }`}
    >
      <Image
        src="/images/pexels-pamanjoe-21896936.jpg"
        alt="Skyline Kota Surabaya dari udara"
        fill
        sizes="(min-width: 1280px) 1200px, 100vw"
        className="object-cover object-[50%_42%] opacity-20 mix-blend-luminosity"
      />
      {/* Warm gold & sky glow accents */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#FBBF24]/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-blue-400/25 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-amber-300 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" aria-hidden="true" />
            {ROLE_LABEL[user.role] ?? user.role} · SIGAP Surabaya
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-blue-100/85 sm:text-[15px]">
            {subtitle}
          </p>
        </div>

        {cta ? (
          <Link
            href={cta.href}
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#FBBF24] to-[#F5B731] px-6 py-3 text-sm font-bold text-[#0B1E47] shadow-[0_12px_24px_-6px_rgba(245,183,49,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105"
          >
            <span>{cta.label}</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        ) : null}
      </div>
    </section>
  );
}

export function DashboardShell({ user, title, subtitle, children, cta }: DashboardShellProps) {
  const nav = NAV_BY_ROLE[user.role] ?? [];
  const initials = getInitials(user.nama);
  const isWorkspaceRole = user.role === 'Admin' || user.role === 'Petugas';

  // Admin & Petugas: Full-Width Workspace Shell dengan Sidebar menempel di tepi paling kiri
  if (isWorkspaceRole) {
    return (
      <div className="flex min-h-screen w-full flex-col text-ink lg:flex-row">
        {/* Sidebar Menempel di Tepi Kiri (Desktop) */}
        <aside className="sticky left-0 top-0 z-30 hidden h-screen w-64 shrink-0 flex-col rounded-r-3xl bg-gradient-to-b from-[#0B1E47] via-[#10295E] to-[#14357A] p-5 text-white shadow-[8px_0_32px_-12px_rgba(11,30,71,0.38)] lg:flex lg:w-72">
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <SigapLogo href="/" size="sm" variant="light" />
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              {user.role}
            </span>
          </div>

          <div className="mt-5 flex-1 overflow-y-auto pr-1">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-200/60">
              Menu Utama
            </p>
            <div className="mt-2.5">
              <DashboardNav nav={nav} variant="sidebar" />
            </div>
          </div>

          <div className="mt-auto space-y-3 border-t border-white/10 pt-5">
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] text-xs font-extrabold text-[#0B1E47] ring-2 ring-white/30">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{user.nama}</p>
                <p className="truncate text-xs text-blue-200/80">
                  {ROLE_LABEL[user.role] ?? user.role}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between px-1">
              <LogoutButton variant="dark" />
              <span className="text-[11px] text-blue-200/60">Pemkot SBY</span>
            </div>
          </div>
        </aside>

        {/* Area Konten Utama + Mobile Header */}
        <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-5 lg:p-8">
          <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 sm:gap-6">
            {/* Mobile Floating Top Bar for Admin/Petugas */}
            <header className="sticky top-3 z-40 rounded-[24px] border border-white/85 bg-white/85 px-4 py-3 shadow-[0_12px_35px_-12px_rgba(15,38,92,0.14)] backdrop-blur-xl lg:hidden">
              <div className="flex items-center justify-between gap-3">
                <SigapLogo href="/" size="sm" variant="dark" />
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#0B1E47] to-[#1D4ED8] text-[11px] font-bold text-white ring-2 ring-blue-100">
                    {initials}
                  </div>
                  <LogoutButton variant="light" />
                </div>
              </div>
              <div className="mt-3">
                <DashboardNav nav={nav} variant="mobile" />
              </div>
            </header>

            <main className="sigap-glass-shell w-full rounded-[28px] p-5 sm:p-7">
              <HeroBanner user={user} title={title} subtitle={subtitle} cta={cta} compact />
              {children}
            </main>

            <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/80 bg-white/60 px-6 py-4 text-xs text-muted backdrop-blur-md">
              <span>© 2026 Pemerintah Kota Surabaya · SIGAP Workspace</span>
              <InstallPrompt />
            </footer>
          </div>
        </div>
      </div>
    );
  }

  // Warga Shell: Floating Pill Glass Top Navbar + Spacious Bento Content + Deep Navy Footer
  return (
    <div className="flex min-h-screen flex-col text-ink">
      <div className="sticky top-3 z-40 px-3 sm:px-6">
        <header className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-full border border-white/85 bg-white/80 px-4 shadow-[0_12px_35px_-12px_rgba(15,38,92,0.14)] backdrop-blur-xl sm:px-6">
          <SigapLogo href="/" size="sm" variant="dark" />

          <DashboardNav nav={nav} variant="topbar" />

          <div className="flex items-center gap-2.5 sm:gap-3">
            <NotificationBell />
            <Link
              href="/warga/profil"
              className="flex items-center gap-2.5 rounded-full border border-slate-200/70 bg-white/80 py-1 pl-1 pr-3 transition-colors hover:border-blue-200 hover:bg-blue-50/50"
              title="Profil Saya"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#0B1E47] to-[#1D4ED8] text-xs font-bold text-white ring-2 ring-blue-100">
                {initials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block max-w-[120px] truncate text-xs font-bold leading-tight text-ink">
                  {user.nama}
                </span>
                <span className="block text-[10px] font-medium leading-tight text-muted">
                  Warga
                </span>
              </span>
            </Link>
            <LogoutButton variant="light" />
          </div>
        </header>

        {/* Mobile Pill Nav */}
        <div className="mx-auto mt-2 max-w-7xl md:hidden">
          <DashboardNav nav={nav} variant="mobile" />
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <HeroBanner user={user} title={title} subtitle={subtitle} cta={cta} />
        {children}
      </main>

      <footer className="mt-10 rounded-t-[32px] bg-gradient-to-br from-[#0B1E47] via-[#0F2657] to-[#112B63] text-white">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <SigapLogo href="/" size="sm" variant="light" />
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-blue-100/75">
                Sistem Informasi Gerak Aduan Publik — kanal resmi aspirasi, laporan warga, dan
                pemantauan tindak lanjut Kota Surabaya.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Navigasi Cepat
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {nav.slice(0, 5).map((item) =>
                  item.href ? (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-blue-100/80 transition-colors hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Kontak Resmi
              </p>
              <p className="mt-3 text-sm font-semibold text-white">Pemerintah Kota Surabaya</p>
              <p className="mt-1 text-xs text-blue-100/75">
                Jl. Taman Surya No. 1, Ketabang, Surabaya 60272
              </p>
              <p className="mt-1 text-xs text-blue-100/75">
                Command Center 112 · saran@surabaya.go.id
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-blue-200/70">
            <span>© 2026 Pemerintah Kota Surabaya · SIGAP</span>
            <InstallPrompt />
          </div>
        </div>
      </footer>
    </div>
  );
}
