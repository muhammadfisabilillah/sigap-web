import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { StatusBadge } from '@/src/components/ui/status-badge';
import { requireRole } from '@/src/lib/auth/guard';
import { db } from '@/src/prisma/db';
import { KTP_BUCKET, getSignedFileUrl } from '@/src/lib/storage/supabase';
import { formatTanggal } from '@/src/lib/aduan/labels';

export const metadata: Metadata = {
  title: 'Status Pengajuan Domisili',
};

export default function StatusDomisiliPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StatusDomisili />
    </Suspense>
  );
}

const STATUS_LABEL: Record<string, string> = {
  Menunggu: 'Menunggu verifikasi',
  Diterima: 'Diterima',
  Ditolak: 'Ditolak',
};

async function StatusDomisili() {
  await connection();
  const user = await requireRole('Warga');

  const pengajuan = await db.orm.public.VerifikasiDomisili
    .select('status', 'catatan', 'fileKtpUrl', 'createdAt')
    .where({ userId: user.id })
    .first();

  if (!pengajuan) {
    return (
      <DashboardShell
        user={user}
        title="Status Pengajuan Domisili"
        subtitle="Pantau status verifikasi berkas domisili KTP Kota Surabaya Anda."
      >
        <div className="sigap-glass-card rounded-[28px] px-6 py-12 text-center">
          <p className="text-sm font-medium text-muted">Anda belum mengajukan verifikasi domisili.</p>
          <Link
            href="/domisili"
            className="mt-4 inline-flex rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-900/20 hover:brightness-110"
          >
            Ajukan verifikasi domisili
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const fileUrl = await getSignedFileUrl(KTP_BUCKET, pengajuan.fileKtpUrl);
  const kecamatan = user.kecamatanId
    ? await db.orm.public.Kecamatan.first({ id: user.kecamatanId })
    : null;

  return (
    <DashboardShell
      user={user}
      title="Status Pengajuan Domisili"
      subtitle="Pantau status verifikasi berkas domisili KTP Kota Surabaya Anda."
    >
      <div className="sigap-glass-card rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Status pengajuan
            </p>
            <div className="mt-1.5">
              <StatusBadge
                status={pengajuan.status}
                label={STATUS_LABEL[pengajuan.status] ?? pengajuan.status}
              />
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-secondary">
            Diajukan {formatTanggal(pengajuan.createdAt)}
          </span>
        </div>

        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/75 p-4">
              <p className="text-xs font-semibold text-muted">Nama pemohon</p>
              <p className="mt-1 text-sm font-bold text-ink">{user.nama}</p>
            </div>
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/75 p-4">
              <p className="text-xs font-semibold text-muted">Kecamatan</p>
              <p className="mt-1 text-sm font-bold text-ink">{kecamatan?.nama ?? '-'}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50/45 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Berkas KTP</p>
            <a
              href={fileUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-brand shadow-xs ring-1 ring-blue-200/80 transition-colors hover:bg-blue-50"
            >
              Lihat berkas yang diunggah →
            </a>
            <p className="mt-2 text-xs text-muted">
              Tautan ini hanya berlaku 1 jam dan hanya untuk Anda.
            </p>
          </div>

          {pengajuan.status === 'Ditolak' ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4">
              <h2 className="text-sm font-bold text-rose-900">Pengajuan ditolak</h2>
              <p className="mt-1 text-sm text-rose-800">
                {pengajuan.catatan ?? 'Silakan unggah ulang berkas KTP yang lebih jelas.'}
              </p>
            </div>
          ) : null}

          {pengajuan.status === 'Menunggu' ? (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-900">
              Berkas Anda sedang ditinjau oleh petugas. Anda tetap dapat mengunggah ulang berkas
              apabila ada perbaikan.
            </p>
          ) : null}

          {pengajuan.status === 'Diterima' ? (
            <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-900">
              Domisili Anda sudah terverifikasi. Akun Anda aktif dan dapat membuat aduan.
            </p>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            href="/warga"
            className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-secondary transition-colors hover:bg-slate-50 hover:text-ink"
          >
            Kembali ke dasbor
          </Link>
          <Link
            href="/domisili"
            className="rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-900/20 hover:brightness-110"
          >
            {pengajuan.status === 'Ditolak' ? 'Pengajuan ulang' : 'Unggah ulang berkas'}
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}
