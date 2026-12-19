'use client';

import Link from 'next/link';
import { useState } from 'react';
import { StatusBadge } from '@/src/components/ui/status-badge';
import { STATUS_ADUAN_LABEL } from '@/src/lib/aduan/labels';

export type AduanSerupaItem = {
  id: number;
  nomorTiket: string;
  judul: string;
  status: string;
  totalUpvote: number;
  kategoriNama: string;
  kecamatanNama: string;
  jarakMeter: number | null;
  sudahUpvote: boolean;
  adalahMilikSendiri: boolean;
};

function formatJarak(jarakMeter: number | null): string | null {
  if (jarakMeter === null) return null;
  if (jarakMeter < 1000) return `~${jarakMeter} m dari lokasi`;
  return `~${(jarakMeter / 1000).toFixed(1)} km dari lokasi`;
}

export function SimilarAduanModal({
  items,
  isFromSubmit,
  onClose,
  onContinueCreate,
  onItemUpdated,
}: {
  items: AduanSerupaItem[];
  isFromSubmit: boolean;
  onClose: () => void;
  onContinueCreate: () => void;
  onItemUpdated: (aduanId: number, sudahUpvote: boolean, totalUpvote: number) => void;
}) {
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpvote(aduanId: number) {
    if (loadingId !== null) return;
    setError(null);
    setLoadingId(aduanId);
    try {
      const response = await fetch(`/api/aduan/${aduanId}/upvote`, { method: 'POST' });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; sudahUpvote?: boolean; totalUpvote?: number }
        | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error ?? 'Gagal mendukung aduan. Coba lagi.');
        return;
      }
      onItemUpdated(
        aduanId,
        Boolean(data.sudahUpvote),
        typeof data.totalUpvote === 'number' ? data.totalUpvote : 0,
      );
    } catch {
      setError('Koneksi ke server gagal. Coba lagi.');
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E47]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="similar-aduan-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-white/90 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
              Aduan Serupa Terdeteksi
            </span>
            <h2
              id="similar-aduan-title"
              className="mt-2.5 text-lg font-extrabold tracking-tight text-ink"
            >
              Sudah ada laporan serupa di sekitar lokasi ini
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-secondary sm:text-sm">
              Anda bisa langsung mendukung (upvote) laporan yang sudah ada agar lebih cepat
              diprioritaskan, atau tetap membuat aduan baru.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-full p-1.5 text-muted hover:bg-slate-100 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800"
          >
            {error}
          </p>
        ) : null}

        <ul className="mt-5 space-y-3">
          {items.map((item) => {
            const jarak = formatJarak(item.jarakMeter);
            const busy = loadingId === item.id;
            return (
              <li
                key={item.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      status={item.status}
                      label={STATUS_ADUAN_LABEL[item.status] ?? item.status}
                    />
                    <span className="font-mono text-[11px] font-semibold text-secondary">
                      {item.nomorTiket}
                    </span>
                  </div>
                  {jarak ? (
                    <span className="text-[11px] font-semibold text-brand">{jarak}</span>
                  ) : null}
                </div>

                <Link
                  href={`/warga/aduan/${item.id}`}
                  className="mt-2 block text-sm font-bold text-ink hover:text-brand hover:underline"
                >
                  {item.judul}
                </Link>
                <p className="mt-0.5 text-xs text-muted">
                  {item.kategoriNama} · Kec. {item.kecamatanNama}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/warga/aduan/${item.id}`}
                    className="text-xs font-bold text-brand hover:underline"
                  >
                    Buka link aduan →
                  </Link>

                  {item.adalahMilikSendiri ? (
                    <span className="rounded-full bg-slate-200/70 px-3 py-1.5 text-[11px] font-semibold text-secondary">
                      Aduan Anda ({item.totalUpvote} dukungan)
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleUpvote(item.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                        item.sudahUpvote
                          ? 'bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] text-white'
                          : 'border border-brand/30 bg-blue-50 text-brand hover:bg-brand hover:text-white'
                      }`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path d="m18 15-6-6-6 6" />
                      </svg>
                      {busy
                        ? 'Memproses...'
                        : item.sudahUpvote
                          ? `Didukung (${item.totalUpvote})`
                          : `Upvote saja (${item.totalUpvote})`}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-ink transition-colors hover:bg-slate-50 sm:text-sm"
          >
            Cukup upvote aduan yang ada
          </button>
          <button
            type="button"
            onClick={onContinueCreate}
            className="cursor-pointer rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:brightness-110 sm:text-sm"
          >
            {isFromSubmit ? 'Tetap kirim aduan baru' : 'Tetap buat aduan baru'}
          </button>
        </div>
      </div>
    </div>
  );
}

