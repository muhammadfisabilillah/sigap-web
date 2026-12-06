import Link from 'next/link';

type SigapLogoProps = {
  variant?: 'light' | 'dark';
  href?: string;
  size?: 'sm' | 'md';
};

export function SigapLogo({ variant = 'light', href = '/', size = 'md' }: SigapLogoProps) {
  const isLight = variant === 'light';
  const titleClass = isLight ? 'text-white' : 'text-ink';
  const subtitleClass = isLight ? 'text-blue-200/80' : 'text-muted';
  const iconBoxSize = size === 'sm' ? 'h-9 w-9 rounded-xl' : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5"
      aria-label="SIGAP Surabaya - beranda"
    >
      <span
        className={`flex ${iconBoxSize} shrink-0 items-center justify-center bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] text-[#0B1E47] shadow-[0_6px_16px_-4px_rgba(245,183,49,0.55)] transition-transform duration-200 group-hover:scale-105`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className={iconSize}>
          <path d="M3.75 8.25a.75.75 0 0 1 .75-.75h2.89l5.05-3.366A1 1 0 0 1 14 4.966V19.034a1 1 0 0 1-1.56.832L7.39 16.5H4.5a.75.75 0 0 1-.75-.75V8.25zm12.5 1.5a1 1 0 0 1 1 1 3.5 3.5 0 0 1 0 2.5 1 1 0 1 1-1.898-.633 1.5 1.5 0 0 0 0-1.234 1 1 0 0 1 .898-.633zM18 5.75a1 1 0 0 1 1 1 7.5 7.5 0 0 1 0 10.5 1 1 0 1 1-1.5-1.32 5.5 5.5 0 0 0 0-7.86 1 1 0 0 1 .5-2.32z" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span
          className={`${
            size === 'sm' ? 'text-[16px]' : 'text-[19px]'
          } font-extrabold leading-none tracking-tight ${titleClass}`}
        >
          SIGAP
        </span>
        <span className={`mt-0.5 text-[11px] font-semibold leading-none ${subtitleClass}`}>
          Surabaya
        </span>
      </span>
    </Link>
  );
}
