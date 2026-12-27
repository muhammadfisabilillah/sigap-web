'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getAksiAdmin, type StatusAduan } from '@/src/lib/aduan/transitions';

function labelCepat(statusTujuan: StatusAduan, kecamatanNama: string): string {
  switch (statusTujuan) {
    case 'Diproses':
      return 'Proses aduan';
    case 'DiteruskanKecamatan':
      return `Teruskan ke Kec. ${kecamatanNama}`;
    case 'Selesai':
      return 'Tetapkan selesai';
    default:
      return statusTujuan;
  }
}

export function AdminQuickAction({
  aduanId,
  currentStatus,
  kecamatanNama,
}: {
  aduanId: number;
  currentStatus: string;
  kecamatanNama: string;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const aksiCepat = getAksiAdmin(currentStatus).filter((aksi) => !aksi.butuhCatatan);

  if (aksiCepat.length === 0) return null;

  async function handleAction(targetStatus: StatusAduan) {
    if (isLoading) return;
    setError(null);
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/aduan/${aduanId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error ?? 'Gagal mengubah status.');
        return;
      }
      router.refresh();
    } catch {
      setError('Koneksi ke server gagal.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
      <div className="flex flex-wrap gap-2">
        {aksiCepat.map((aksi) => (
          <button
            key={aksi.value}
            type="button"
            disabled={isLoading}
            onClick={() => void handleAction(aksi.value)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Memproses...' : labelCepat(aksi.value, kecamatanNama)}
          </button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-[11px] font-medium text-rose-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

