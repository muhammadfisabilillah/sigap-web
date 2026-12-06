'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { StatusBadge } from '@/src/components/ui/status-badge';

export type PengajuanDomisili = {
  status: 'Menunggu' | 'Diterima' | 'Ditolak';
  catatan: string | null;
  diajukanPada: string;
} | null;

type DomisiliFormProps = {
  pengajuan: PengajuanDomisili;
};

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_SIZE = 2 * 1024 * 1024;

const STATUS_META: Record<string, { label: string }> = {
  Menunggu: { label: 'Menunggu verifikasi' },
  Diterima: { label: 'Diterima' },
  Ditolak: { label: 'Ditolak' },
};

export function DomisiliForm({ pengajuan }: DomisiliFormProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const meta = pengajuan ? STATUS_META[pengajuan.status] : null;

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    setSuccess(null);

    const selected = event.target.files?.[0] ?? null;
    if (!selected) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setFile(null);
      event.target.value = '';
      setError('Jenis berkas harus JPG, PNG, atau PDF.');
      return;
    }
    if (selected.size > MAX_SIZE) {
      setFile(null);
      event.target.value = '';
      setError('Ukuran berkas maksimal 2 MB.');
      return;
    }
    if (selected.size === 0) {
      setFile(null);
      event.target.value = '';
      setError('Berkas kosong. Pilih berkas lain.');
      return;
    }
    setFile(selected);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    if (!file) {
      setError('Pilih berkas KTP terlebih dahulu.');
      return;
    }

    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const body = new FormData();
      body.append('file', file);

      const response = await fetch('/api/domisili', { method: 'POST', body });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; message?: string }
        | null;

      if (!response.ok || !data?.ok) {
        setError(data?.error ?? 'Gagal mengirim berkas. Silakan coba lagi.');
        return;
      }

      setSuccess(data.message ?? 'Pengajuan verifikasi domisili terkirim.');
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
      router.refresh();
    } catch {
      setError('Koneksi ke server gagal. Periksa jaringan Anda dan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="sigap-glass-card rounded-[28px] p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Status pengajuan
            </p>
            <p className="mt-1 text-sm font-medium text-secondary">
              {pengajuan
                ? `Diajukan pada ${formatDate(pengajuan.diajukanPada)}`
                : 'Belum ada berkas domisili yang diajukan.'}
            </p>
          </div>
          {pengajuan ? (
            <StatusBadge
              status={pengajuan.status}
              label={meta ? meta.label : pengajuan.status}
            />
          ) : (
            <StatusBadge tone="slate" label="Belum diajukan" />
          )}
        </div>

        {pengajuan?.status === 'Ditolak' ? (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5">
            <h2 className="text-sm font-bold text-rose-900">Pengajuan ditolak</h2>
            <p className="mt-1 text-sm text-rose-800">
              {pengajuan.catatan ?? 'Silakan unggah ulang berkas KTP yang lebih jelas.'}
            </p>
          </div>
        ) : null}

        {pengajuan?.status === 'Menunggu' ? (
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm font-medium text-amber-900">
            Berkas Anda sedang ditinjau oleh petugas. Anda tetap dapat mengunggah ulang berkas
            apabila ada perbaikan.
          </p>
        ) : null}

        {pengajuan?.status === 'Diterima' ? (
          <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-900">
            Domisili Anda sudah terverifikasi. Akun akan aktif setelah status akun diperbarui oleh
            petugas.
          </p>
        ) : null}
      </div>

      <div className="sigap-glass-card rounded-[28px] p-6">
        <h2 className="text-base font-bold tracking-tight text-ink">
          {pengajuan ? 'Unggah ulang berkas KTP' : 'Unggah berkas KTP'}
        </h2>
        <p className="mt-1 text-sm text-secondary">
          Format JPG, PNG, atau PDF. Ukuran maksimal 2 MB. Pastikan seluruh bagian KTP terbaca
          jelas.
        </p>

        {error ? (
          <p
            role="alert"
            aria-live="polite"
            className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {error}
          </p>
        ) : null}

        {success ? (
          <p
            role="status"
            className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            {success}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label htmlFor="file" className="mb-1.5 block text-sm font-semibold text-ink">
              Berkas KTP
            </label>
            <label
              htmlFor="file"
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/35 p-6 text-center transition-colors hover:border-brand/60 hover:bg-blue-50/60"
            >
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-brand">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" x2="12" y1="3" y2="15" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-ink">
                {file ? file.name : 'Klik untuk memilih berkas KTP'}
              </span>
              <span className="mt-1 text-xs text-muted">
                {file ? `${formatSize(file.size)} · Siap dikirim` : 'JPG, PNG, atau PDF · Maks. 2 MB'}
              </span>
              <input
                ref={inputRef}
                id="file"
                name="file"
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                onChange={handleFileChange}
                disabled={isLoading}
                className="sr-only"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading || !file}
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-6 py-3 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(29,78,216,0.45)] transition-all hover:-translate-y-0.5 hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Mengunggah...' : pengajuan ? 'Kirim ulang pengajuan' : 'Kirim pengajuan'}
          </button>
        </form>
      </div>
    </div>
  );
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
