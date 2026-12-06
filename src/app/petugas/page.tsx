import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { ModuleCard, StatCard } from '@/src/components/dashboard/dashboard-cards';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { BarChart } from '@/src/components/dashboard/bar-chart';
import { requireRole } from '@/src/lib/auth/guard';
import { getPengajuanDomisili } from '@/src/lib/verifikasi/query';
import { db } from '@/src/prisma/db';

export const metadata: Metadata = {
  title: 'Dasbor Petugas',
};

export default function PetugasPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PetugasDashboard />
    </Suspense>
  );
}

const STATUS_AKTIF = new Set(['DiteruskanKecamatan', 'MenungguTinjauan']);

const STATUS_LABEL: Record<string, string> = {
  MenungguVerifikasi: 'Menunggu verifikasi',
  Diproses: 'Diproses',
  DiteruskanKecamatan: 'Diteruskan kecamatan',
  MenungguTinjauan: 'Menunggu tinjauan',
  Selesai: 'Selesai',
  Ditolak: 'Ditolak',
};

async function PetugasDashboard() {
  await connection();
  const user = await requireRole('Petugas');

  const kecamatan = user.kecamatanId
    ? await db.orm.public.Kecamatan.first({ id: user.kecamatanId })
    : null;

  const aduanWilayah = user.kecamatanId
    ? await db.orm.public.Aduan.where({ kecamatanId: user.kecamatanId }).all()
    : [];

  const aduanAktif = aduanWilayah.filter((aduan) => STATUS_AKTIF.has(aduan.status));
  const domisiliMenunggu = user.kecamatanId
    ? (await getPengajuanDomisili(user, 'Menunggu')).length
    : 0;

  const statusHitung = new Map<string, number>();
  for (const aduan of aduanWilayah) {
    statusHitung.set(aduan.status, (statusHitung.get(aduan.status) ?? 0) + 1);
  }
  const chartStatus = Object.entries(STATUS_LABEL)
    .map(([value, label]) => ({ label, value: statusHitung.get(value) ?? 0 }))
    .filter((item) => item.value > 0);

  const aduanSelesai = aduanWilayah.filter((aduan) => aduan.status === 'Selesai').length;
  const pctSelesai =
    aduanWilayah.length > 0 ? Math.round((aduanSelesai / aduanWilayah.length) * 100) : 0;

  return (
    <DashboardShell
      user={user}
      title="Dasbor Petugas Kecamatan"
      subtitle={
        kecamatan
          ? `Wilayah kerja: Kecamatan ${kecamatan.nama}.`
          : 'Wilayah kerja belum ditetapkan. Hubungi admin untuk penugasan kecamatan.'
      }
      cta={{ label: 'Aduan Wilayah', href: '/petugas/aduan' }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Aduan wilayah"
          value={aduanWilayah.length}
          hint={kecamatan ? `Kecamatan ${kecamatan.nama}` : 'Belum ada wilayah'}
        />
        <StatCard
          label="Perlu tindak lanjut"
          value={aduanAktif.length}
          tone="warning"
          hint="Diteruskan ke kecamatan."
        />
        <StatCard
          label="Verifikasi domisili"
          value={domisiliMenunggu}
          tone="warning"
          hint="Pengajuan warga wilayah Anda."
        />
        <StatCard
          label="Selesai ditangani"
          value={aduanSelesai}
          tone="success"
          hint={`${pctSelesai}% tingkat penyelesaian.`}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BarChart
            title="Status aduan wilayah"
            subtitle={kecamatan ? `Kecamatan ${kecamatan.nama}` : 'Belum ada wilayah'}
            items={chartStatus}
          />
        </div>

        <section className="flex flex-col justify-between rounded-[28px] bg-gradient-to-br from-[#0B1E47] via-[#112B63] to-[#1D4ED8] p-6 text-white shadow-[0_18px_40px_-12px_rgba(11,30,71,0.35)] lg:col-span-5">
          <div>
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-300 backdrop-blur-md">
              Ringkasan Wilayah
            </span>
            <h2 className="mt-3 text-xl font-extrabold tracking-tight">
              {kecamatan ? `Kecamatan ${kecamatan.nama}` : 'Wilayah Belum Ditugaskan'}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-blue-100/85 sm:text-sm">
              Pantau aduan lapangan yang diteruskan admin dan tinjau berkas KTP warga di wilayah
              kerja Anda.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs backdrop-blur-md">
              <span className="font-medium text-blue-100">Tingkat Penyelesaian</span>
              <span className="text-base font-extrabold text-amber-300 tabular-nums">
                {pctSelesai}%
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/petugas/aduan"
                className="rounded-full bg-[#FBBF24] px-4 py-2 text-xs font-bold text-[#0B1E47] shadow-sm transition-all hover:brightness-105"
              >
                Buka Aduan Wilayah
              </Link>
              <Link
                href="/petugas/verifikasi-domisili"
                className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                Verifikasi KTP
              </Link>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ModuleCard
          index={0}
          title="Aduan wilayah"
          description="Lihat aduan yang masuk ke kecamatan Anda dan perbarui progres penanganan lapangan."
          href="/petugas/aduan"
          cta="Lihat aduan wilayah"
        />
        <ModuleCard
          index={1}
          title="Validasi domisili"
          description="Validasi kebenaran domisili warga di wilayah kecamatan Anda."
          href="/petugas/verifikasi-domisili"
          cta="Verifikasi sekarang"
        />
        <ModuleCard
          index={2}
          title="Riwayat tindak lanjut"
          description="Jejak perubahan status aduan yang Anda tangani. Tersedia di detail tiap aduan."
        />
        <ModuleCard
          index={3}
          title="Notifikasi"
          description="Pemberitahuan aduan baru yang diteruskan ke wilayah Anda."
        />
      </div>
    </DashboardShell>
  );
}
