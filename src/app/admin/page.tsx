import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { ModuleCard, StatCard } from '@/src/components/dashboard/dashboard-cards';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { BarChart } from '@/src/components/dashboard/bar-chart';
import { requireRole } from '@/src/lib/auth/guard';
import { db } from '@/src/prisma/db';

export const metadata: Metadata = {
  title: 'Dasbor Admin',
};

export default function AdminPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  await connection();
  const user = await requireRole('Admin');

  const [domisiliMenunggu, aduanMenunggu, warga, semuaAduan, kategoriRows] = await Promise.all([
    db.orm.public.VerifikasiDomisili.where({ status: 'Menunggu' }).all(),
    db.orm.public.Aduan.where({ status: 'MenungguVerifikasi' }).all(),
    db.orm.public.User.where({ role: 'Warga' }).all(),
    db.orm.public.Aduan.all(),
    db.orm.public.Kategori.all(),
  ]);

  const kategoriMap = new Map(kategoriRows.map((k) => [k.id, k.nama]));
  const kategoriHitung = new Map<string, number>();
  for (const aduan of semuaAduan) {
    const nama = kategoriMap.get(aduan.kategoriId) ?? 'Lainnya';
    kategoriHitung.set(nama, (kategoriHitung.get(nama) ?? 0) + 1);
  }
  const chartKategori = [...kategoriHitung.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const totalAduan = semuaAduan.length;
  const countDiproses = semuaAduan.filter(
    (a) =>
      a.status === 'Diproses' ||
      a.status === 'DiteruskanKecamatan' ||
      a.status === 'MenungguTinjauan',
  ).length;
  const countSelesai = semuaAduan.filter((a) => a.status === 'Selesai').length;
  const countDitolak = semuaAduan.filter((a) => a.status === 'Ditolak').length;
  const pctSelesai = totalAduan > 0 ? Math.round((countSelesai / totalAduan) * 100) : 0;

  return (
    <DashboardShell
      user={user}
      title="Dasbor Admin"
      subtitle="Verifikasi domisili warga dan kelola aduan yang masuk ke pemerintah kota."
      cta={{ label: 'Verifikasi Domisili', href: '/admin/verifikasi-domisili' }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Domisili menunggu"
          value={domisiliMenunggu.length}
          tone="warning"
          hint="Berkas KTP yang perlu ditinjau."
        />
        <StatCard
          label="Aduan baru"
          value={aduanMenunggu.length}
          tone="warning"
          hint="Menunggu verifikasi admin."
        />
        <StatCard label="Total warga" value={warga.length} hint="Akun warga terdaftar." />
        <StatCard
          label="Aduan selesai"
          value={countSelesai}
          tone="success"
          hint={`${pctSelesai}% dari ${totalAduan} total aduan.`}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BarChart
            title="Aduan per kategori"
            subtitle="6 kategori terbanyak dari seluruh aduan masuk"
            items={chartKategori}
          />
        </div>

        <section className="sigap-glass-card flex flex-col justify-between rounded-[28px] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold tracking-tight text-ink">Ringkasan Penanganan</h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200/70 tabular-nums">
                {pctSelesai}% tuntas
              </span>
            </div>
            <p className="mt-1 text-xs text-muted">
              Distribusi seluruh aduan warga Surabaya berdasarkan tahap status.
            </p>

            <div className="mt-5 space-y-3">
              {[
                { label: 'Menunggu Verifikasi', count: aduanMenunggu.length, dot: 'bg-blue-500', bg: 'bg-blue-50/80 text-blue-800' },
                { label: 'Sedang Diproses', count: countDiproses, dot: 'bg-amber-500', bg: 'bg-amber-50/80 text-amber-800' },
                { label: 'Selesai Ditangani', count: countSelesai, dot: 'bg-emerald-500', bg: 'bg-emerald-50/80 text-emerald-800' },
                { label: 'Ditolak', count: countDitolak, dot: 'bg-rose-500', bg: 'bg-rose-50/80 text-rose-800' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-2xl border border-slate-200/60 bg-slate-50/70 px-4 py-3"
                >
                  <span className="flex items-center gap-2.5 text-xs font-semibold text-ink sm:text-sm">
                    <span className={`h-2.5 w-2.5 rounded-full ${row.dot}`} aria-hidden="true" />
                    {row.label}
                  </span>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold tabular-nums ${row.bg}`}>
                    {row.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ModuleCard
          index={0}
          title="Verifikasi domisili"
          description="Tinjau berkas KTP warga, terima atau tolak pengajuan beserta catatannya."
          href="/admin/verifikasi-domisili"
          cta="Verifikasi sekarang"
        />
        <ModuleCard
          index={1}
          title="Kelola aduan"
          description="Periksa kelayakan aduan, teruskan ke instansi atau petugas kecamatan."
          href="/admin/aduan"
          cta="Kelola aduan"
        />
        <ModuleCard
          index={2}
          title="Data instansi"
          description="Kelola daftar instansi tujuan penerusan aduan."
        />
        <ModuleCard
          index={3}
          title="Laporan & statistik"
          description="Rekap aduan per kategori, kecamatan, dan status penanganan."
        />
      </div>
    </DashboardShell>
  );
}
