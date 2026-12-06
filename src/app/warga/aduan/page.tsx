import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { AduanList } from '@/src/components/aduan/aduan-list';
import { requireRole } from '@/src/lib/auth/guard';
import { getAduanSaya } from '@/src/lib/aduan/query';

export const metadata: Metadata = {
  title: 'Aduan Saya',
};

export default function AduanSayaPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AduanSaya />
    </Suspense>
  );
}

async function AduanSaya() {
  await connection();
  const user = await requireRole('Warga');
  const aduan = await getAduanSaya(user.id);

  return (
    <DashboardShell
      user={user}
      title="Aduan Saya"
      subtitle="Semua aduan yang pernah Anda kirim beserta status penanganannya."
      cta={{ label: '+ Buat Aduan Baru', href: '/warga/aduan/baru' }}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/85 px-4 py-1.5 text-xs font-bold text-ink shadow-xs backdrop-blur-md tabular-nums">
          <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
          {aduan.length} laporan dikirim
        </span>
        <Link
          href="/warga/aduan/baru"
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-900/20 transition-all hover:-translate-y-0.5 hover:brightness-110 sm:text-sm"
        >
          + Buat aduan baru
        </Link>
      </div>
      <AduanList aduan={aduan} emptyMessage="Anda belum membuat aduan apa pun." />
    </DashboardShell>
  );
}
