import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { requireRole } from '@/src/lib/auth/guard';
import { db } from '@/src/prisma/db';
import { enrichAduan, type AduanRow } from '@/src/lib/aduan/query';
import { AduanDetailBody } from '@/src/components/aduan/aduan-detail-body';
import { AduanLiveRefresh } from '@/src/components/aduan/aduan-live-refresh';
import { UpvoteButton } from '@/src/components/aduan/upvote-button';

export const metadata: Metadata = {
  title: 'Detail Aduan',
};

export default function DetailAduanPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DetailAduan params={params} />
    </Suspense>
  );
}

async function DetailAduan({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const user = await requireRole('Warga');
  const { id } = await params;
  const aduanId = Number(id);

  const row = Number.isInteger(aduanId)
    ? ((await db.orm.public.Aduan.first({ id: aduanId })) as AduanRow | null)
    : null;

  if (!row) {
    return (
      <DashboardShell user={user} title="Detail Aduan" subtitle="Aduan tidak ditemukan.">
        <div className="sigap-glass-card rounded-[28px] p-8 text-center">
          <p className="text-sm text-muted">Aduan dengan ID tersebut tidak ditemukan.</p>
          <Link
            href="/warga/aduan"
            className="mt-4 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
          >
            Kembali ke Aduan Saya
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const [item] = await enrichAduan([row]);
  const riwayat = await db.orm.public.RiwayatStatus.where({ aduanId }).all();

  return (
    <DashboardShell
      user={user}
      title={item.judul}
      subtitle={`${item.nomorTiket} · Kec. ${item.kecamatanNama} · ${item.kategoriNama}`}
    >
      <Link
        href="/warga/aduan"
        className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/85 px-4 py-2 text-xs font-bold text-brand shadow-xs backdrop-blur-md transition-colors hover:bg-blue-50"
      >
        ← Kembali ke Aduan Saya
      </Link>

      <AduanLiveRefresh aduanId={item.id} initialStatus={item.status} />

      <AduanDetailBody
        item={item}
        riwayat={riwayat}
        upvote={<UpvoteButton aduanId={item.id} initialTotal={item.totalUpvote} />}
      />
    </DashboardShell>
  );
}
