'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export function UpvoteButton({
  aduanId,
  initialTotal,
}: {
  aduanId: number;
  initialTotal: number;
}) {
  const [total, setTotal] = useState(initialTotal);
  const [sudahUpvote, setSudahUpvote] = useState(false);
  const [bolehUpvote, setBolehUpvote] = useState(true);
  const [alasan, setAlasan] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/aduan/${aduanId}/upvote`)
      .then((response) => response.json())
      .then(
        (data: {
          ok?: boolean;
          sudahUpvote?: boolean;
          totalUpvote?: number;
          bolehUpvote?: boolean;
          alasan?: string | null;
        }) => {
          if (cancelled || !data?.ok) return;
          setSudahUpvote(Boolean(data.sudahUpvote));
          if (typeof data.totalUpvote === 'number') setTotal(data.totalUpvote);
          setBolehUpvote(data.bolehUpvote !== false);
          setAlasan(data.alasan ?? null);
        },
      )
      .catch(() => {
        // Status upvote tidak diketahui — tombol tetap bisa diklik.
      });
    return () => {
      cancelled = true;
    };
  }, [aduanId]);

  async function handleToggle() {
    if (isLoading) return;
    setError(null);
    setIsLoading(true);
    try {
      const response = await fetch(`/api/aduan/${aduanId}/upvote`, { method: 'POST' });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; sudahUpvote?: boolean; totalUpvote?: number }
        | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error ?? 'Gagal memproses dukungan. Coba lagi.');
        return;
      }
      setSudahUpvote(Boolean(data.sudahUpvote));
      if (typeof data.totalUpvote === 'number') setTotal(data.totalUpvote);
    } catch {
      setError('Koneksi ke server gagal. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }

  if (!bolehUpvote) {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-4xl font-extrabold tracking-tight text-ink tabular-nums">{total}</p>
        <p className="text-xs font-medium text-muted">
          warga mendukung · {alasan ?? 'Tidak dapat mendukung aduan ini.'}
        </p>
        {alasan?.includes('Profil') ? (
          <Link
            href="/warga/profil"
            className="mt-1 inline-flex items-center rounded-full bg-blue-50 px-4 py-1.5 text-xs font-bold text-brand hover:bg-blue-100"
          >
            Atur kecamatan di Profil
          </Link>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div>
        <p className="text-4xl font-extrabold tracking-tight text-ink tabular-nums">{total}</p>
        <p className="mt-1 text-xs font-medium text-muted">warga mendukung laporan ini</p>
      </div>

      <button
        type="button"
        onClick={handleToggle}
        disabled={isLoading}
        aria-pressed={sudahUpvote}
        className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
          sudahUpvote
            ? 'bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] text-white shadow-md shadow-blue-900/20'
            : 'border-2 border-navy/15 bg-blue-50/80 text-navy hover:border-brand hover:bg-navy hover:text-white'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path d="m18 15-6-6-6 6" />
        </svg>
        <span>{isLoading ? 'Memproses...' : sudahUpvote ? 'Laporan Didukung' : 'Dukung Laporan'}</span>
      </button>

      {error ? <span className="text-xs font-medium text-rose-700">{error}</span> : null}
      {!error ? (
        <span className="text-xs text-muted">
          {sudahUpvote ? 'Terima kasih atas dukungan Anda.' : 'Dukung aduan yang menurut Anda penting.'}
        </span>
      ) : null}
    </div>
  );
}
