import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { VerifikasiList } from '@/src/components/verifikasi/verifikasi-list';
import { requireRole } from '@/src/lib/auth/guard';
import { getPengajuanDomisili } from '@/src/lib/verifikasi/query';
import { db } from '@/src/prisma/db';

export const metadata: Metadata = {
  title: 'Verifikasi Domisili Wilayah',
};

export default function PetugasVerifikasiPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PetugasVerifikasi />
    </Suspense>
  );
}

async function PetugasVerifikasi() {
  await connection();
  const user = await requireRole('Petugas');

  const kecamatan = user.kecamatanId
    ? await db.orm.public.Kecamatan.first({ id: user.kecamatanId })
    : null;

  const pengajuan = await getPengajuanDomisili(user);
  const menunggu = pengajuan.filter((p) => p.status === 'Menunggu');
  const selesai = pengajuan.filter((p) => p.status !== 'Menunggu');

  return (
    <DashboardShell
      user={user}
      title="Verifikasi Domisili Wilayah"
      subtitle={
        kecamatan
          ? `Hanya pengajuan warga Kecamatan ${kecamatan.nama} yang tampil di sini.`
          : 'Wilayah kerja belum ditetapkan. Hubungi admin untuk penugasan kecamatan.'
      }
    >
      <div className="mb-3 flex items-center gap-2.5">
        <h2 className="text-base font-bold tracking-tight text-ink">Menunggu verifikasi</h2>
        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 tabular-nums">
          {menunggu.length}
        </span>
      </div>
      <VerifikasiList pengajuan={menunggu} />

      {selesai.length > 0 ? (
        <>
          <div className="mb-3 mt-8 flex items-center gap-2.5">
            <h2 className="text-base font-bold tracking-tight text-ink">Sudah diproses</h2>
            <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-secondary tabular-nums">
              {selesai.length}
            </span>
          </div>
          <VerifikasiList pengajuan={selesai} />
        </>
      ) : null}
    </DashboardShell>
  );
}
