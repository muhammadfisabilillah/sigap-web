import Link from 'next/link';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import {
  DomisiliForm,
  type PengajuanDomisili,
} from '@/src/components/domisili/domisili-form';
import { requireRole } from '@/src/lib/auth/guard';
import { db } from '@/src/prisma/db';

export const metadata: Metadata = {
  title: 'Verifikasi Domisili',
};

export default function DomisiliPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DomisiliDashboard />
    </Suspense>
  );
}

async function DomisiliDashboard() {
  await connection();
  const user = await requireRole('Warga');

  const pengajuan = await db.orm.public.VerifikasiDomisili
    .select('status', 'catatan', 'createdAt')
    .where({ userId: user.id })
    .first();

  const data: PengajuanDomisili = pengajuan
    ? {
        status: pengajuan.status,
        catatan: pengajuan.catatan ?? null,
        diajukanPada: pengajuan.createdAt,
      }
    : null;

  return (
    <DashboardShell
      user={user}
      title="Verifikasi Domisili"
      subtitle="Unggah KTP agar petugas kecamatan dapat memverifikasi domisili Anda."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <DomisiliForm pengajuan={data} />
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-[24px] bg-gradient-to-br from-[#0B1E47] via-[#112B63] to-[#1D4ED8] p-6 text-white shadow-[0_18px_40px_-12px_rgba(11,30,71,0.35)]">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-300 backdrop-blur-md">
              Syarat Berkas KTP
            </span>
            <h2 className="mt-3 text-lg font-extrabold tracking-tight">
              Pastikan dokumen terbaca jelas
            </h2>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-blue-100/90 sm:text-sm">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FBBF24]" />
                <span>Foto KTP asli secara utuh, tidak terpotong, dan bebas pantulan cahaya.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FBBF24]" />
                <span>NIK, nama lengkap, dan alamat kecamatan Kota Surabaya terlihat jelas.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FBBF24]" />
                <span>Pastikan pilihan Kecamatan di halaman Profil sesuai dengan KTP Anda.</span>
              </li>
            </ul>
          </div>

          <div className="sigap-glass-card rounded-[24px] p-6">
            <h2 className="text-sm font-bold text-ink">Privasi & Keamanan Data</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-secondary">
              Berkas KTP disimpan terenkripsi dan hanya dapat diakses oleh petugas verifikasi resmi
              Pemerintah Kota Surabaya.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                href="/domisili/status"
                className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-brand hover:bg-blue-100"
              >
                Lihat detail status →
              </Link>
              <Link
                href="/warga/profil"
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-secondary hover:text-ink"
              >
                Cek profil
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
}
