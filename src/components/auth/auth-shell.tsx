import type { ReactNode } from 'react';
import { SigapLogo } from '@/src/components/brand/sigap-logo';
import { AuthPhotoCarousel } from '@/src/components/auth/auth-photo-carousel';

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <main className="flex min-h-screen w-full items-center justify-center p-3 sm:p-6 lg:p-8">
      <div className="sigap-glass-shell mx-auto grid w-full max-w-6xl overflow-hidden rounded-[32px] lg:min-h-[680px] lg:grid-cols-[minmax(0,46fr)_minmax(0,54fr)]">
        {/* Left Visual Panel */}
        <aside className="relative hidden overflow-hidden p-4 lg:block">
          <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#0B1E47]">
            <AuthPhotoCarousel />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E47]/95 via-[#0B1E47]/45 to-[#0B1E47]/30" />

            <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between p-8">
              <div className="pointer-events-auto flex items-center justify-between gap-3">
                <SigapLogo href="/" variant="light" />
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-md">
                  Kota Surabaya
                </span>
              </div>

              <div className="pointer-events-auto mb-12 max-w-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBBF24] px-3 py-1 text-[11px] font-bold text-[#0B1E47] shadow-sm">
                  Layanan Publik Resmi
                </span>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.45)]">
                  Aduan warga, ditangani bersama.
                </h2>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-blue-100/90">
                  Satu kanal resmi Pemerintah Kota Surabaya untuk melaporkan persoalan dan memantau
                  progres penanganannya secara transparan.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Form Panel */}
        <section className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-14">
          <div className="mx-auto w-full max-w-[400px]">
            {/* Mobile visual banner */}
            <div className="relative mb-7 h-40 overflow-hidden rounded-2xl bg-[#0B1E47] sm:h-44 lg:hidden">
              <AuthPhotoCarousel compact />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E47]/90 via-[#0B1E47]/35 to-[#0B1E47]/25" />
              <div className="absolute inset-x-0 top-0 z-10 p-4">
                <SigapLogo href="/" size="sm" variant="light" />
              </div>
            </div>

            <div className="mb-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-[11px] font-bold text-brand">
                Portal SIGAP
              </span>
              <h1 className="mt-3 text-[26px] font-extrabold tracking-tight text-ink sm:text-[28px]">
                {title}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-secondary">{description}</p>
            </div>

            {children}

            {footer ? (
              <div className="mt-8 border-t border-slate-200/70 pt-4 text-[11px] font-medium text-muted">
                {footer}
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
