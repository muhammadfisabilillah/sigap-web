type BadgeTone = 'blue' | 'amber' | 'emerald' | 'rose' | 'slate';

const TONE_CLASSES: Record<BadgeTone, { pill: string; dot: string }> = {
  blue: {
    pill: 'bg-blue-50 text-blue-700 border-blue-200/80',
    dot: 'bg-blue-500',
  },
  amber: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dot: 'bg-amber-500',
  },
  emerald: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  rose: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dot: 'bg-rose-500',
  },
  slate: {
    pill: 'bg-slate-100 text-slate-700 border-slate-200/80',
    dot: 'bg-slate-400',
  },
};

const STATUS_TO_TONE: Record<string, BadgeTone> = {
  // Masuk / Baru
  MenungguVerifikasi: 'blue',
  Menunggu: 'blue',
  Dibuat: 'blue',
  // Diproses / Ditangani
  Diproses: 'amber',
  DiteruskanKecamatan: 'amber',
  MenungguTinjauan: 'amber',
  Diverifikasi: 'amber',
  Diteruskan: 'amber',
  DitindakLanjuti: 'amber',
  // Selesai / Terverifikasi
  Selesai: 'emerald',
  Diterima: 'emerald',
  Terverifikasi: 'emerald',
  DitetapkanSelesai: 'emerald',
  // Ditolak / Belum terverifikasi
  Ditolak: 'rose',
  Dikembalikan: 'rose',
  BelumTerverifikasi: 'rose',
};

export function toneForStatus(status: string): BadgeTone {
  return STATUS_TO_TONE[status] ?? 'slate';
}

export function StatusBadge({
  status,
  label,
  tone,
  glass = false,
  className = '',
}: {
  status?: string;
  label: string;
  tone?: BadgeTone;
  glass?: boolean;
  className?: string;
}) {
  const resolvedTone = tone ?? (status ? toneForStatus(status) : 'slate');
  const styles = TONE_CLASSES[resolvedTone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold leading-none ${
        glass ? 'bg-white/90 backdrop-blur-md shadow-sm ' + styles.pill.replace(/bg-[^\s]+/, '') : styles.pill
      } ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
