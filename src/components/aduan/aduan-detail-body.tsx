import type { ReactNode } from 'react';
import { AduanMap } from '@/src/components/map/aduan-map';
import { StatusBadge, toneForStatus } from '@/src/components/ui/status-badge';
import {
  STATUS_ADUAN_LABEL,
  STATUS_RIWAYAT_LABEL,
  formatTanggal,
  type AduanItem,
} from '@/src/lib/aduan/labels';

export type RiwayatRow = {
  id: number;
  status: string;
  statusAduan: string;
  catatan: string | null;
  createdAt: string;
};

const TIMELINE_DOT: Record<string, string> = {
  blue: 'bg-blue-500 ring-blue-100',
  amber: 'bg-amber-500 ring-amber-100',
  emerald: 'bg-emerald-500 ring-emerald-100',
  rose: 'bg-rose-500 ring-rose-100',
  slate: 'bg-slate-400 ring-slate-100',
};

export function AduanDetailBody({
  item,
  riwayat,
  action,
  actionTitle = 'Tindakan',
  upvote,
}: {
  item: AduanItem;
  riwayat: RiwayatRow[];
  action?: ReactNode;
  actionTitle?: string;
  upvote?: ReactNode;
}) {
  const riwayatTerurut = riwayat
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
  const lat = Number(item.latitude);
  const lng = Number(item.longitude);
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Kolom Utama Kiri */}
      <div className="space-y-6 lg:col-span-8">
        {item.fotoUrls.length > 0 ? (
          <section className="sigap-glass-card rounded-[28px] p-4 sm:p-5">
            <a
              href={item.fotoUrls[0]}
              target="_blank"
              rel="noreferrer"
              className="block overflow-hidden rounded-2xl border border-slate-200/70"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.fotoUrls[0]}
                alt="Foto bukti aduan utama"
                className="aspect-[16/10] w-full object-cover transition-transform duration-300 hover:scale-[1.01]"
              />
            </a>
            {item.fotoUrls.length > 1 ? (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {item.fotoUrls.slice(1).map((url, index) => (
                  <a
                    key={`${url}-${index}`}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="overflow-hidden rounded-xl border border-slate-200/70"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Foto bukti aduan ${index + 2}`}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-200 hover:scale-105"
                      loading="lazy"
                    />
                  </a>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        <section className="sigap-glass-card rounded-[28px] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge
                status={item.status}
                label={STATUS_ADUAN_LABEL[item.status] ?? item.status}
              />
              <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-secondary">
                {item.nomorTiket}
              </span>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand">
              {item.kategoriNama}
            </span>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Deskripsi Aduan
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink sm:text-[15px]">
                {item.deskripsi}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold text-muted">Dibuat pada</p>
                <p className="mt-1 text-sm font-semibold text-ink">{formatTanggal(item.createdAt)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold text-muted">Kecamatan & Tujuan</p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  Kecamatan {item.kecamatanNama}
                </p>
                {item.status === 'DiteruskanKecamatan' ||
                item.status === 'MenungguTinjauan' ||
                item.instansiNama ? (
                  <p className="mt-1 text-xs font-medium text-amber-800">
                    Diteruskan ke Kecamatan {item.kecamatanNama}
                    {item.instansiNama ? ` (${item.instansiNama})` : ''}
                  </p>
                ) : null}
              </div>
              <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 sm:col-span-2">
                <p className="text-xs font-semibold text-muted">Wilayah & Koordinat</p>
                <p className="mt-1 font-mono text-xs font-semibold text-ink sm:text-sm">
                  {hasCoords ? `${lat.toFixed(6)}, ${lng.toFixed(6)}` : 'Koordinat belum tersedia'}
                </p>
                {hasCoords ? (
                  <a
                    href={`https://www.google.com/maps?q=${lat},${lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
                  >
                    Buka di Google Maps →
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className="sigap-glass-card rounded-[28px] p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold tracking-tight text-ink">Lokasi di Peta</h2>
              <p className="text-xs text-muted">Kecamatan {item.kecamatanNama}, Kota Surabaya</p>
            </div>
            <span className="rounded-full border border-blue-200/70 bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">
              Titik Terverifikasi
            </span>
          </div>
          <AduanMap
            points={
              hasCoords
                ? [
                    {
                      id: item.id,
                      latitude: lat,
                      longitude: lng,
                      judul: item.judul,
                      nomorTiket: item.nomorTiket,
                      kecamatanNama: item.kecamatanNama,
                    },
                  ]
                : []
            }
            height={300}
          />
        </section>

        {action ? (
          <section className="sigap-glass-card rounded-[28px] p-6">
            <h2 className="mb-4 text-base font-bold tracking-tight text-ink">{actionTitle}</h2>
            {action}
          </section>
        ) : null}
      </div>

      {/* Kolom Samping Kanan: Dukungan + Riwayat Status */}
      <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
        <section className="sigap-glass-card rounded-[28px] p-6">
          {upvote ? (
            upvote
          ) : (
            <div className="text-center">
              <p className="text-4xl font-extrabold tracking-tight text-ink tabular-nums">
                {item.totalUpvote}
              </p>
              <p className="mt-1 text-xs font-medium text-muted">
                warga mendukung laporan ini
              </p>
            </div>
          )}
        </section>

        <aside className="sigap-glass-card rounded-[28px] p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold tracking-tight text-ink">Riwayat Status</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-secondary tabular-nums">
              {riwayatTerurut.length}
            </span>
          </div>

          {riwayatTerurut.length === 0 ? (
            <p className="mt-4 text-sm text-muted">Belum ada riwayat penanganan.</p>
          ) : (
            <ol className="relative mt-5 space-y-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-0.5 before:bg-slate-200">
              {riwayatTerurut.map((r) => {
                const tone = toneForStatus(r.statusAduan);
                const dotClass = TIMELINE_DOT[tone] ?? TIMELINE_DOT.slate;
                return (
                  <li key={r.id} className="relative pl-7">
                    <span
                      className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full ring-4 ${dotClass}`}
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        status={r.statusAduan}
                        label={STATUS_ADUAN_LABEL[r.statusAduan] ?? r.statusAduan}
                      />
                      <span className="text-[11px] font-medium text-muted">
                        {formatTanggal(r.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-ink">
                      {STATUS_RIWAYAT_LABEL[r.status] ?? r.status}
                    </p>
                    {r.catatan ? (
                      <p className="mt-1 rounded-xl bg-slate-50/90 px-3 py-2 text-xs leading-relaxed text-secondary">
                        {r.catatan}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </aside>
      </div>
    </div>
  );
}
