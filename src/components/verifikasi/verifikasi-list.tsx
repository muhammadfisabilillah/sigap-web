import { VerifikasiActions } from '@/src/components/verifikasi/verifikasi-actions';
import { StatusBadge } from '@/src/components/ui/status-badge';
import { formatTanggal } from '@/src/lib/aduan/labels';
import type { PengajuanItem } from '@/src/lib/verifikasi/query';

const STATUS_LABEL: Record<string, string> = {
  Menunggu: 'Menunggu verifikasi',
  Diterima: 'Diterima',
  Ditolak: 'Ditolak',
};

export function VerifikasiList({ pengajuan }: { pengajuan: PengajuanItem[] }) {
  if (pengajuan.length === 0) {
    return (
      <div className="sigap-glass-card rounded-[28px] px-6 py-12 text-center">
        <p className="text-sm font-medium text-muted">Tidak ada pengajuan domisili.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {pengajuan.map((item) => (
        <li key={item.id} className="sigap-glass-card rounded-[24px] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-tight text-ink">{item.nama}</h2>
              <p className="mt-1 text-xs font-medium text-secondary sm:text-sm">
                {item.email} · Kec. {item.kecamatanNama} · Diajukan {formatTanggal(item.createdAt)}
              </p>
            </div>
            <StatusBadge
              status={item.status}
              label={STATUS_LABEL[item.status] ?? item.status}
            />
          </div>

          {item.catatan ? (
            <p className="mt-3 rounded-2xl border border-slate-200/70 bg-slate-50/80 px-4 py-2.5 text-sm text-secondary">
              {item.catatan}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={item.fileKtpUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 px-4 py-1.5 text-xs font-bold text-brand transition-colors hover:bg-blue-100"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Lihat berkas KTP
            </a>
          </div>

          <VerifikasiActions id={item.id} status={item.status} />
        </li>
      ))}
    </ul>
  );
}
