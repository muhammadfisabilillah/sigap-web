'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function PetugasTindakLanjutForm({
  aduanId,
  currentStatus,
}: {
  aduanId: number;
  currentStatus: string;
}) {
  const router = useRouter();
  const [catatan, setCatatan] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;
    if (catatan.trim().length < 10) {
      setError('Catatan tindak lanjut minimal 10 karakter.');
      return;
    }

    setError(null);
    setSuccess(null);
    setIsLoading(true);
    try {
      const response = await fetch(`/api/petugas/aduan/${aduanId}/tindak-lanjut`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ catatan: catatan.trim() }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; message?: string }
        | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error ?? 'Gagal mencatat tindak lanjut. Coba lagi.');
        return;
      }
      setSuccess(data.message ?? 'Tindak lanjut dicatat.');
      setCatatan('');
      router.refresh();
    } catch {
      setError('Koneksi ke server gagal. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }

  const bisaTindakLanjut =
    currentStatus === 'DiteruskanKecamatan' || currentStatus === 'MenungguTinjauan';

  if (!bisaTindakLanjut) {
    return (
      <p className="text-sm text-muted">
        Tindak lanjut baru dapat dicatat setelah aduan diteruskan ke kecamatan oleh Admin.
      </p>
    );
  }

  return (
    <div>
      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {error}
        </p>
      ) : null}
      {success ? (
        <p
          role="status"
          className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {success}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="catatan" className="mb-1.5 block text-sm font-semibold text-ink">
            Catatan tindak lanjut di lapangan
          </label>
          <textarea
            id="catatan"
            rows={4}
            value={catatan}
            onChange={(event) => setCatatan(event.target.value)}
            placeholder="Contoh: Tim sudah turun ke lokasi, lubang ditandai dan menunggu jadwal perbaikan."
            disabled={isLoading}
            className="sigap-input"
          />
          <p className="mt-1.5 text-xs text-muted">
            Minimal 10 karakter. Catatan ini mengubah status aduan ke &quot;Menunggu tinjauan&quot; dan
            mengirim notifikasi ke warga.
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="cursor-pointer rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-900/20 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Memproses...' : 'Catat tindak lanjut'}
        </button>
      </form>
    </div>
  );
}
