import Link from 'next/link';
import { AdminQuickAction } from '@/src/components/aduan/admin-quick-action';
import { StatusBadge } from '@/src/components/ui/status-badge';
import { STATUS_ADUAN_LABEL, formatTanggal, type AduanItem } from '@/src/lib/aduan/labels';

export function AduanList({
  aduan,
  emptyMessage,
  basePath = '/warga/aduan',
  showAdminActions = false,
}: {
  aduan: AduanItem[];
  emptyMessage: string;
  basePath?: string;
  showAdminActions?: boolean;
}) {
  if (aduan.length === 0) {
    return (
      <div className="sigap-glass-card rounded-[28px] px-6 py-14 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-200/70 bg-blue-50 text-brand">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <path d="M9 15h6" />
          </svg>
        </div>
        <p className="mt-3 text-sm font-medium text-muted">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {aduan.map((item) => (
        <li key={item.id}>
          <div className="group sigap-glass-card sigap-card-hover flex h-full flex-col overflow-hidden rounded-3xl p-4">
            <Link href={`${basePath}/${item.id}`} className="flex flex-1 flex-col">
              {/* Thumbnail + floating status badge */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1E47] via-[#112B63] to-[#1D4ED8]">
                {item.fotoUrls[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.fotoUrls[0]}
                    alt={item.judul}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-blue-100/75">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      className="h-8 w-8"
                      aria-hidden="true"
                    >
                      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    </svg>
                    <span className="text-[11px] font-medium">Tanpa foto</span>
                  </div>
                )}

                <div className="absolute left-3 top-3">
                  <StatusBadge
                    status={item.status}
                    label={STATUS_ADUAN_LABEL[item.status] ?? item.status}
                    glass
                  />
                </div>

                <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#0B1E47]/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
                  {item.nomorTiket}
                </span>
              </div>

              {/* Card body */}
              <div className="mt-4 flex flex-1 flex-col px-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand">
                  {item.kategoriNama}
                </p>
                <h2 className="mt-1 line-clamp-1 text-base font-bold tracking-tight text-ink group-hover:text-brand">
                  {item.judul}
                </h2>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-secondary">
                  {item.deskripsi}
                </p>

                {item.status === 'DiteruskanKecamatan' ||
                item.status === 'MenungguTinjauan' ||
                item.instansiNama ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      → Kec. {item.kecamatanNama}
                      {item.instansiNama ? ` · ${item.instansiNama}` : ''}
                    </span>
                  </div>
                ) : null}

                {/* Footer metadata */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-muted">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex min-w-0 items-center gap-1 truncate font-medium">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-3.5 w-3.5 shrink-0 text-brand"
                        aria-hidden="true"
                      >
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <span className="truncate">{item.kecamatanNama}</span>
                    </span>
                    <span className="hidden truncate text-[11px] sm:inline">
                      {formatTanggal(item.createdAt).split(',')[0]}
                    </span>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-navy tabular-nums">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="h-3 w-3 text-brand"
                      aria-hidden="true"
                    >
                      <path d="m18 15-6-6-6 6" />
                    </svg>
                    {item.totalUpvote}
                  </span>
                </div>
              </div>
            </Link>

            {showAdminActions ? (
              <AdminQuickAction
                aduanId={item.id}
                currentStatus={item.status}
                kecamatanNama={item.kecamatanNama}
              />
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
