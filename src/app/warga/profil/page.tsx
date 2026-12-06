import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { DashboardShell } from '@/src/components/dashboard/dashboard-shell';
import { PageSkeleton } from '@/src/components/dashboard/page-skeleton';
import { ProfilForm } from '@/src/components/profil/profil-form';
import { StatusBadge } from '@/src/components/ui/status-badge';
import { requireRole } from '@/src/lib/auth/guard';
import { db } from '@/src/prisma/db';

export const metadata: Metadata = {
  title: 'Profil Saya',
};

const STATUS_LABEL: Record<string, string> = {
  BelumTerverifikasi: 'Belum terverifikasi',
  MenungguVerifikasi: 'Menunggu verifikasi',
  Terverifikasi: 'Terverifikasi',
};

function getInitials(nama: string): string {
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfilPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Profil />
    </Suspense>
  );
}


async function Profil() {
  await connection();
  const user = await requireRole('Warga');

  const [kecamatanRows, freshUser] = await Promise.all([
    db.orm.public.Kecamatan.all(),
    db.orm.public.User.first({ id: user.id }),
  ]);

  const kecamatan = kecamatanRows
    .map((row) => ({ id: row.id, nama: row.nama }))
    .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));

  const kecamatanNama = kecamatan.find(
    (item) => item.id === (freshUser?.kecamatanId ?? user.kecamatanId),
  )?.nama;

  const statusLabel = STATUS_LABEL[user.statusAkun] ?? user.statusAkun;
  const initials = getInitials(user.nama);

  return (
    <DashboardShell
      user={user}
      title="Profil Saya"
      subtitle="Kelola identitas dan kecamatan Anda."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Identitas */}
        <section className="sigap-glass-card overflow-hidden rounded-[28px] lg:col-span-5">
          <div className="relative h-40">
            <Image
              src="/images/Surabaya.jpg"
              alt="Ikon Kota Surabaya"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-[50%_50%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E47]/90 via-[#0B1E47]/35 to-transparent" />
          </div>

          <div className="relative px-6 pb-6 pt-0">
            <div className="-mt-10 mb-4 flex items-end justify-between gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#0B1E47] to-[#1D4ED8] text-2xl font-extrabold text-white shadow-lg ring-4 ring-white">
                {initials}
              </div>
              <StatusBadge status={user.statusAkun} label={statusLabel} />
            </div>

            <h2 className="text-xl font-extrabold tracking-tight text-ink">{user.nama}</h2>
            <p className="mt-0.5 text-sm text-secondary">{user.email}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full border border-blue-200/70 bg-blue-50 px-3 py-1 text-[11px] font-bold text-brand">
                Warga Kota Surabaya
              </span>
            </div>

            <dl className="mt-6 w-full space-y-3 border-t border-slate-100 pt-5 text-sm">
              <div className="flex items-baseline justify-between gap-4 rounded-2xl bg-slate-50/80 px-4 py-2.5">
                <dt className="text-xs font-semibold text-muted">NIK</dt>
                <dd className="font-mono font-semibold text-ink">
                  {freshUser?.nik?.trim() || 'Belum diisi'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 rounded-2xl bg-slate-50/80 px-4 py-2.5">
                <dt className="text-xs font-semibold text-muted">Kecamatan</dt>
                <dd className="font-semibold text-ink">
                  {kecamatanNama ?? 'Belum diatur'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 rounded-2xl bg-slate-50/80 px-4 py-2.5">
                <dt className="text-xs font-semibold text-muted">Nomor HP</dt>
                <dd className="font-semibold text-ink">
                  {freshUser?.noHp?.trim() || 'Belum diisi'}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Form edit */}
        <section className="sigap-glass-card rounded-[28px] p-6 sm:p-8 lg:col-span-7">
          <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-brand">
            Pembaruan Data
          </span>
          <h2 className="mt-3 text-lg font-extrabold tracking-tight text-ink">Edit profil</h2>
          <p className="mt-1 text-sm text-secondary">
            Pastikan kecamatan sesuai KTP Anda — petugas akan memvalidasinya saat verifikasi.
          </p>
          <div className="mt-6">
            <ProfilForm
              kecamatan={kecamatan}
              initialKecamatanId={freshUser?.kecamatanId ?? user.kecamatanId ?? null}
              initialNoHp={freshUser?.noHp ?? ''}
              initialNik={freshUser?.nik ?? ''}
            />
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
