'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getAksiAdmin, type StatusAduan } from '@/src/lib/aduan/transitions';

type InstansiOption = { id: number; nama: string };

export function AdminStatusForm({
  aduanId,
  currentStatus,
  kecamatanNama,
  instansiNama,
  instansi,
}: {
  aduanId: number;
  currentStatus: string;
  kecamatanNama: string;
  instansiNama?: string | null;
  instansi: InstansiOption[];
}) {
  const router = useRouter();
  const aksi = getAksiAdmin(currentStatus);
  const [status, setStatus] = useState<StatusAduan | ''>(aksi[0]?.value ?? '');
  const [catatan, setCatatan] = useState('');
  const [instansiId, setInstansiId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const effectiveStatus = aksi.some((item) => item.value === status)
    ? status
    : (aksi[0]?.value ?? '');
  const aksiAktif = aksi.find((item) => item.value === effectiveStatus);

  if (aksi.length === 0 || !effectiveStatus) {
    return (
      <div className="space-y-2 text-sm text-muted">
        {currentStatus === 'DiteruskanKecamatan' ? (
          <>
            <p className="font-semibold text-ink">
              Diteruskan ke: Kecamatan {kecamatanNama}
              {instansiNama ? ` (${instansiNama})` : ''}
            </p>
            <p>
              Aduan sedang ditangani petugas Kecamatan {kecamatanNama}. Anda dapat menetapkan
              status selesai setelah petugas mengirim hasil tinjauan.
            </p>
          </>
        ) : (
          <p>Tidak ada tindakan Admin yang tersedia untuk status aduan saat ini.</p>
        )}
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || !effectiveStatus) return;
    if (aksiAktif?.butuhCatatan && catatan.trim().length < 5) {
      setError('Catatan penolakan wajib diisi (minimal 5 karakter).');
      return;
    }

    setError(null);
    setSuccess(null);
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/aduan/${aduanId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: effectiveStatus,
          catatan: catatan.trim() || undefined,
          instansiId: instansiId ? Number(instansiId) : undefined,
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; message?: string }
        | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error ?? 'Gagal memperbarui status. Coba lagi.');
        return;
      }
      setSuccess(data.message ?? 'Status aduan diperbarui.');
      setCatatan('');
      setInstansiId('');
      router.refresh();
    } catch {
      setError('Koneksi ke server gagal. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass = 'sigap-input';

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
          <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-ink">
            Tindakan selanjutnya
          </label>
          <select
            id="status"
            value={effectiveStatus}
            onChange={(event) => setStatus(event.target.value as StatusAduan)}
            disabled={isLoading}
            className={inputClass}
          >
            {aksi.map((option) => (
              <option key={option.value} value={option.value}>
                {option.value === 'DiteruskanKecamatan'
                  ? `Teruskan ke Kecamatan ${kecamatanNama}`
                  : option.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-muted">
            {effectiveStatus === 'DiteruskanKecamatan'
              ? `Aduan akan diteruskan dan ditangani oleh petugas Kecamatan ${kecamatanNama}.`
              : 'Status berubah berurutan. Hanya tindakan berikutnya yang tersedia.'}
          </p>
        </div>

        {aksiAktif?.butuhInstansi ? (
          <div>
            <label htmlFor="instansiId" className="mb-1.5 block text-sm font-medium text-ink">
              Teruskan ke instansi <span className="font-normal text-muted">(opsional)</span>
            </label>
            <select
              id="instansiId"
              value={instansiId}
              onChange={(event) => setInstansiId(event.target.value)}
              disabled={isLoading || instansi.length === 0}
              className={inputClass}
            >
              <option value="">
                {instansi.length === 0 ? 'Belum tersedia' : 'Tidak diteruskan ke instansi'}
              </option>
              {instansi.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div>
          <label htmlFor="catatan" className="mb-1.5 block text-sm font-medium text-ink">
            Catatan untuk warga
            {aksiAktif?.butuhCatatan ? (
              <span className="font-normal text-red-700"> (wajib)</span>
            ) : (
              <span className="font-normal text-muted"> (opsional)</span>
            )}
          </label>
          <textarea
            id="catatan"
            rows={3}
            value={catatan}
            onChange={(event) => setCatatan(event.target.value)}
            placeholder={
              aksiAktif?.butuhCatatan
                ? 'Jelaskan alasan penolakan dengan jelas.'
                : 'Contoh: Aduan Anda telah diteruskan ke kecamatan untuk ditindaklanjuti.'
            }
            disabled={isLoading}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="cursor-pointer rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-900/20 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Memproses...' : 'Simpan status'}
        </button>
      </form>
    </div>
  );
}
