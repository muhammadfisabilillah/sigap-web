'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';
import type { NotifikasiItem } from '@/src/lib/notifikasi/query';
import { formatWaktuRelatif } from '@/src/lib/notifikasi/time';

function pathDetailAduan(role: string, aduanId: number): string {
  if (role === 'Admin') return `/admin/aduan/${aduanId}`;
  if (role === 'Petugas') return `/petugas/aduan/${aduanId}`;
  return `/warga/aduan/${aduanId}`;
}

export function NotificationList({
  initialNotifikasi,
  initialBelumDibaca,
  role,
}: {
  initialNotifikasi: NotifikasiItem[];
  initialBelumDibaca: number;
  role: string;
}) {
  const [items, setItems] = useState<NotifikasiItem[]>(initialNotifikasi);
  const [belumDibaca, setBelumDibaca] = useState(initialBelumDibaca);
  const [loading, setLoading] = useState(false);

  const muat = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/notifikasi', { cache: 'no-store' });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        notifikasi?: NotifikasiItem[];
        belumDibaca?: number;
      } | null;
      if (data?.ok && Array.isArray(data.notifikasi)) {
        setItems(data.notifikasi);
        setBelumDibaca(data.belumDibaca ?? 0);
      }
    } catch {
      // Biarkan data lama tampil.
    } finally {
      setLoading(false);
    }
  }, []);

  async function tandaiDibaca(id: number) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, dibaca: true } : item)));
    setBelumDibaca((prev) => Math.max(0, prev - 1));
    try {
      await fetch('/api/notifikasi', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aksi: 'tandai_satuan', id }),
      });
    } catch {
      // Abaikan.
    }
  }

  async function tandaiSemuaDibaca() {
    setItems((prev) => prev.map((item) => ({ ...item, dibaca: true })));
    setBelumDibaca(0);
    try {
      await fetch('/api/notifikasi', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aksi: 'tandai_semua' }),
      });
    } catch {
      // Abaikan.
    }
  }

  return (
    <div className="sigap-glass-card overflow-hidden rounded-[28px]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
        <div>
          <p className="text-base font-bold tracking-tight text-ink">
            {belumDibaca > 0
              ? `${belumDibaca} notifikasi belum dibaca`
              : 'Semua notifikasi sudah dibaca'}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            Pemberitahuan perubahan status aduan dan verifikasi domisili Anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={muat}
            disabled={loading}
            className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-secondary transition-colors hover:bg-slate-50 hover:text-ink disabled:opacity-60"
          >
            {loading ? 'Memuat...' : 'Muat ulang'}
          </button>
          {belumDibaca > 0 ? (
            <button
              type="button"
              onClick={tandaiSemuaDibaca}
              className="cursor-pointer rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-blue-900/20 transition-all hover:brightness-110"
            >
              Tandai semua dibaca
            </button>
          ) : null}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="px-6 py-14 text-center text-sm text-muted">
          Belum ada notifikasi. Notifikasi akan muncul saat aduan atau pengajuan domisili Anda
          diperbarui.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 p-3">
          {items.map((item) => (
            <li
              key={item.id}
              className={`rounded-2xl px-4 py-4 transition-colors ${
                item.dibaca ? 'bg-transparent hover:bg-slate-50/70' : 'bg-blue-50/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    item.dibaca ? 'bg-slate-200' : 'bg-brand ring-4 ring-blue-100'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p
                      className={`text-sm ${
                        item.dibaca ? 'font-semibold text-ink' : 'font-bold text-ink'
                      }`}
                    >
                      {item.judul}
                    </p>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-muted" suppressHydrationWarning>
                      {formatWaktuRelatif(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-secondary">{item.pesan}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    {item.aduanId ? (
                      <Link
                        href={pathDetailAduan(role, item.aduanId)}
                        className="rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-brand transition-colors hover:bg-blue-100"
                      >
                        Lihat detail aduan →
                      </Link>
                    ) : null}
                    {!item.dibaca ? (
                      <button
                        type="button"
                        onClick={() => tandaiDibaca(item.id)}
                        className="cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-semibold text-secondary transition-colors hover:text-ink"
                      >
                        Tandai dibaca
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
