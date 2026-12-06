import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { AduanList } from '@/src/components/aduan/aduan-list';
import { AduanMap } from '@/src/components/map/aduan-map';
import { requireRole } from '@/src/lib/auth/guard';
import { getAduanPublik } from '@/src/lib/aduan/query';

export const metadata: Metadata = {
  title: 'Laporan Publik',
};

export default function LaporanPublikPage({
  searchParams,
}: {
  searchParams: Promise<{ urut?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LaporanPublik searchParams={searchParams} />
    </Suspense>
  );
}

async function LaporanPublik({
  searchParams,
}: {
  searchParams: Promise<{ urut?: string }>;
}) {
  await connection();
  const user = await requireRole('Warga');
  const { urut } = await searchParams;
  const byUpvote = urut === 'dukungan';

  const semua = await getAduanPublik();
  const aduan = byUpvote
    ? semua.slice().sort((a, b) => b.totalUpvote - a.totalUpvote)
    : semua;

  return (
    <DashboardShell
      user={user}
      title="Laporan Publik"
      subtitle="Aduan dari warga Surabaya. Dukung aduan penting di kecamatan Anda agar diprioritaskan."
      cta={{ label: '+ Buat Aduan Baru', href: '/warga/aduan/baru' }}
    >
      <section className="sigap-glass-card mb-6 rounded-[28px] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold tracking-tight text-ink">Peta Persebaran Aduan</h2>
            <p className="text-xs text-muted">
              Titik-titik aduan warga Surabaya. Klik penanda untuk melihat ringkasannya.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/70 bg-blue-50 px-3 py-1 text-xs font-bold text-brand tabular-nums">
            <span className="h-2 w-2 animate-pulse rounded-full bg-brand" aria-hidden="true" />
            {aduan.length} titik aktif
          </span>
        </div>
        <AduanMap
          points={aduan.map((item) => ({
            id: item.id,
            latitude: item.latitude,
            longitude: item.longitude,
            judul: item.judul,
            nomorTiket: item.nomorTiket,
            kecamatanNama: item.kecamatanNama,
            href: `/warga/aduan/${item.id}`,
          }))}
          height={340}
        />
      </section>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full border border-white/90 bg-white/80 p-1 shadow-xs backdrop-blur-md">
          <Link
            href="/warga/laporan-publik"
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
              !byUpvote
                ? 'bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] text-white shadow-sm'
                : 'text-secondary hover:text-ink'
            }`}
          >
            Terbaru
          </Link>
          <Link
            href="/warga/laporan-publik?urut=dukungan"
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
              byUpvote
                ? 'bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] text-white shadow-sm'
                : 'text-secondary hover:text-ink'
            }`}
          >
            Paling banyak dukungan
          </Link>
        </div>

        <Link
          href="/warga/aduan/baru"
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-900/20 transition-all hover:-translate-y-0.5 hover:brightness-110 sm:text-sm"
        >
          + Buat aduan baru
        </Link>
      </div>
      <AduanList aduan={aduan} emptyMessage="Belum ada laporan publik." />
    </DashboardShell>
  );
}
