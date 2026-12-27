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
import { PetugasTindakLanjutForm } from '@/src/components/aduan/petugas-tindak-lanjut-form';

export const metadata: Metadata = {
  title: 'Detail Aduan — Petugas',
};

export default function PetugasDetailAduanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PetugasDetailAduan params={params} />
    </Suspense>
  );
}

async function PetugasDetailAduan({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const user = await requireRole('Petugas');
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
            href="/petugas/aduan"
            className="mt-4 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
          >
            Kembali ke aduan wilayah
          </Link>
        </div>
      </DashboardShell>
    );
  }

  if (!user.kecamatanId || row.kecamatanId !== user.kecamatanId) {
    return (
      <DashboardShell user={user} title="Detail Aduan" subtitle="Di luar wilayah kerja.">
        <div className="sigap-glass-card rounded-[28px] p-8 text-center">
          <p className="text-sm text-muted">
            Aduan ini di luar wilayah kerja Anda dan tidak dapat dibuka.
          </p>
          <Link
            href="/petugas/aduan"
            className="mt-4 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
          >
            Kembali ke aduan wilayah
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const [item] = await enrichAduan([row]);
  const riwayat = await db.orm.public.RiwayatStatus.where({ aduanId }).all();
  const isFinal = item.status === 'Selesai' || item.status === 'Ditolak';

  return (
    <DashboardShell
      user={user}
      title={item.judul}
      subtitle={`${item.nomorTiket} · Kec. ${item.kecamatanNama} · ${item.kategoriNama}`}
    >
      <Link
        href="/petugas/aduan"
        className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/85 px-4 py-2 text-xs font-bold text-brand shadow-xs backdrop-blur-md transition-colors hover:bg-blue-50"
      >
        ← Kembali ke aduan wilayah
      </Link>

      <AduanDetailBody
        item={item}
        riwayat={riwayat}
        actionTitle="Catat tindak lanjut"
        action={
          isFinal ? (
            <p className="text-sm text-muted">
              Aduan ini sudah selesai dan tidak dapat ditindaklanjuti lagi.
            </p>
          ) : (
            <PetugasTindakLanjutForm aduanId={item.id} currentStatus={item.status} />
          )
        }
      />
    </DashboardShell>
  );
}
