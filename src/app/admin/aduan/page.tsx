import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { AduanList } from '@/src/components/aduan/aduan-list';
import { requireRole } from '@/src/lib/auth/guard';
import { db } from '@/src/prisma/db';
import { enrichAduan, type AduanRow } from '@/src/lib/aduan/query';
import { STATUS_ADUAN_LABEL } from '@/src/lib/aduan/labels';

export const metadata: Metadata = {
  title: 'Kelola Aduan',
};

const FILTERS = [
  { value: '', label: 'Semua status' },
  { value: 'MenungguVerifikasi', label: 'Menunggu verifikasi' },
  { value: 'Diproses', label: 'Diproses' },
  { value: 'DiteruskanKecamatan', label: 'Diteruskan ke kecamatan' },
  { value: 'MenungguTinjauan', label: 'Menunggu tinjauan' },
  { value: 'Selesai', label: 'Selesai' },
  { value: 'Ditolak', label: 'Ditolak' },
];

export default function AdminAduanPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminAduan searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminAduan({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await connection();
  const user = await requireRole('Admin');
  const { status } = await searchParams;

  const rows = (await db.orm.public.Aduan.all()) as AduanRow[];
  const filtered = status ? rows.filter((r) => r.status === status) : rows;
  const aduan = await enrichAduan(filtered);

  return (
    <DashboardShell
      user={user}
      title="Kelola Aduan"
      subtitle="Periksa aduan masuk, ubah status, dan teruskan ke kecamatan atau instansi."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-3xl border border-white/90 bg-white/80 p-1.5 shadow-xs backdrop-blur-md">
          {FILTERS.map((filter) => {
            const active = (status ?? '') === filter.value;
            const href = filter.value ? `/admin/aduan?status=${filter.value}` : '/admin/aduan';
            return (
              <Link
                key={filter.value || 'semua'}
                href={href}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] text-white shadow-sm'
                    : 'text-secondary hover:bg-slate-100/80 hover:text-ink'
                }`}
              >
                {filter.label}
              </Link>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-brand tabular-nums">
          {aduan.length} aduan
          {status ? ` · ${STATUS_ADUAN_LABEL[status] ?? status}` : ''}
        </span>
      </div>

      <AduanList
        aduan={aduan}
        basePath="/admin/aduan"
        showAdminActions
        emptyMessage="Tidak ada aduan dengan filter ini."
      />
    </DashboardShell>
  );
}
