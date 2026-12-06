import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { AduanForm } from '@/src/components/aduan/aduan-form';
import { requireRole, getVerifiedWarga } from '@/src/lib/auth/guard';
import { db } from '@/src/prisma/db';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Buat Aduan Baru',
};

export default function BuatAduanPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BuatAduan />
    </Suspense>
  );
}

async function BuatAduan() {
  await connection();
  const user = await requireRole('Warga');
  const verified = await getVerifiedWarga();

  if (!verified) {
    return (
      <DashboardShell
        user={user}
        title="Buat Aduan Baru"
        subtitle="Akun Anda perlu terverifikasi sebelum dapat membuat aduan."
      >
        <div className="sigap-glass-card rounded-[28px] p-6 sm:p-8">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-900">
            Akun Anda belum terverifikasi. Selesaikan verifikasi domisili terlebih dahulu, lalu
            kembali ke halaman ini.
          </div>
          <Link
            href="/domisili"
            className="mt-5 inline-flex items-center rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-6 py-3 text-sm font-bold text-white shadow-md shadow-blue-900/20 transition-all hover:brightness-110"
          >
            Ke verifikasi domisili →
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const [kategoriRows, kecamatanRows, instansiRows] = await Promise.all([
    db.orm.public.Kategori.all(),
    db.orm.public.Kecamatan.all(),
    db.orm.public.Instansi.all(),
  ]);

  const kategori = kategoriRows
    .map((row) => ({ id: row.id, nama: row.nama }))
    .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  const kecamatan = kecamatanRows
    .map((row) => ({ id: row.id, nama: row.nama }))
    .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  const instansi = instansiRows
    .map((row) => ({ id: row.id, nama: row.nama }))
    .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));

  return (
    <DashboardShell
      user={user}
      title="Buat Aduan Baru"
      subtitle="Ceritakan persoalan di lingkungan Anda. Petugas akan menindaklanjuti laporan ini."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="sigap-glass-card rounded-[28px] p-6 sm:p-8 lg:col-span-8">
          <AduanForm
            kategori={kategori}
            kecamatan={kecamatan}
            instansi={instansi}
            defaultKecamatanId={user.kecamatanId ?? null}
          />
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-[24px] bg-gradient-to-br from-[#0B1E47] via-[#112B63] to-[#1D4ED8] p-6 text-white shadow-[0_18px_40px_-12px_rgba(11,30,71,0.35)]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-300 backdrop-blur-md">
              Tips Pelaporan Cepat
            </span>
            <h2 className="mt-3 text-lg font-extrabold tracking-tight">
              Agar laporan cepat diproses
            </h2>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-blue-100/90 sm:text-sm">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FBBF24]" />
                <span>Sebutkan patokan lokasi spesifik (nama jalan, gang, atau bangunan terdekat).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FBBF24]" />
                <span>Gunakan tombol &ldquo;Ambil lokasi saya&rdquo; atau klik titik langsung pada peta.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FBBF24]" />
                <span>Lampirkan foto kondisi lapangan yang jelas dan tidak buram (maks. 3 foto).</span>
              </li>
            </ul>
          </div>

          <div className="sigap-glass-card rounded-[24px] p-6">
            <h2 className="text-sm font-bold tracking-tight text-ink">Alur Penanganan Aduan</h2>
            <ol className="mt-4 space-y-3 text-xs">
              <li className="flex items-center gap-3 rounded-xl bg-blue-50/80 px-3.5 py-2.5 font-semibold text-blue-800">
                <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                1. Masuk & Verifikasi Admin
              </li>
              <li className="flex items-center gap-3 rounded-xl bg-amber-50/80 px-3.5 py-2.5 font-semibold text-amber-800">
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                2. Diteruskan ke Kecamatan / Instansi
              </li>
              <li className="flex items-center gap-3 rounded-xl bg-amber-50/80 px-3.5 py-2.5 font-semibold text-amber-800">
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                3. Tindak Lanjut Lapangan
              </li>
              <li className="flex items-center gap-3 rounded-xl bg-emerald-50/80 px-3.5 py-2.5 font-semibold text-emerald-800">
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                4. Selesai & Notifikasi ke Warga
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
}
