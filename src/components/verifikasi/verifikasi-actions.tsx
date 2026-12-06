'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function VerifikasiActions({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<'idle' | 'tolak'>('idle');
  const [catatan, setCatatan] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(aksi: 'Diterima' | 'Ditolak') {
    if (isLoading) return;
    if (aksi === 'Ditolak' && catatan.trim().length < 5) {
      setError('Tulis alasan penolakan (minimal 5 karakter).');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const response = await fetch('/api/verifikasi-domisili', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, aksi, catatan: catatan.trim() || undefined }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error ?? 'Gagal memverifikasi. Coba lagi.');
        return;
      }
      router.refresh();
    } catch {
      setError('Koneksi ke server gagal. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }

  if (status !== 'Menunggu') {
    return <p className="mt-3 text-xs font-medium text-muted">Pengajuan ini sudah diproses.</p>;
  }

  return (
    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800"
        >
          {error}
        </p>
      ) : null}

      {mode === 'tolak' ? (
        <div>
          <label htmlFor={`catatan-${id}`} className="mb-1.5 block text-sm font-semibold text-ink">
            Alasan penolakan
          </label>
          <textarea
            id={`catatan-${id}`}
            rows={3}
            value={catatan}
            onChange={(event) => setCatatan(event.target.value)}
            placeholder="Contoh: Foto KTP tidak terbaca jelas."
            disabled={isLoading}
            className="sigap-input"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => submit('Ditolak')}
              disabled={isLoading}
              className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {isLoading ? 'Memproses...' : 'Tolak pengajuan'}
            </button>
            <button
              type="button"
              onClick={() => setMode('idle')}
              disabled={isLoading}
              className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-secondary transition-colors hover:bg-slate-50 hover:text-ink disabled:opacity-60 sm:text-sm"
            >
              Batal
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => submit('Diterima')}
            disabled={isLoading}
            className="cursor-pointer rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-5 py-2 text-xs font-bold text-white shadow-sm shadow-blue-900/20 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            {isLoading ? 'Memproses...' : 'Terima'}
          </button>
          <button
            type="button"
            onClick={() => setMode('tolak')}
            disabled={isLoading}
            className="cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-secondary transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60 sm:text-sm"
          >
            Tolak
          </button>
        </div>
      )}
    </div>
  );
}
