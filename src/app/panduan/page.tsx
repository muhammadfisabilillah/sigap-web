import type { Metadata } from 'next';
import Link from 'next/link';
import { SigapLogo } from '@/src/components/brand/sigap-logo';

export const metadata: Metadata = {
  title: 'Panduan Penggunaan SIGAP',
  description:
    'Cara menggunakan SIGAP — Sistem Informasi Gerak Aduan Publik Kota Surabaya: cara kerja, cara membuat aduan, dan etika berpartisipasi.',
};

const CARA_KERJA = [
  {
    num: '01',
    judul: 'Daftar & verifikasi domisili',
    isi: 'Buat akun dengan email dan kata sandi, lalu ajukan verifikasi domisili dengan mengunggah foto KTP asli. Setelah diverifikasi petugas, akun Anda aktif dan dapat membuat aduan.',
  },
  {
    num: '02',
    judul: 'Buat aduan',
    isi: 'Isi judul, deskripsi, pilih kategori dan kecamatan, tentukan lokasi (tombol “Ambil lokasi saya” atau klik peta), dan lampirkan minimal 1 foto. Anda mendapat nomor tiket untuk melacak aduan.',
  },
  {
    num: '03',
    judul: 'Diteruskan ke yang berwenang',
    isi: 'Admin memeriksa kelayakan aduan dan meneruskannya ke petugas kecamatan atau instansi terkait (mis. Dinas Bina Marga untuk jalan rusak).',
  },
  {
    num: '04',
    judul: 'Ditindaklanjuti sampai selesai',
    isi: 'Petugas mencatat tindak lanjut di lapangan. Status aduan berubah dari Menunggu verifikasi → Diproses → Diteruskan → Menunggu tinjauan → Selesai. Anda menerima notifikasi pada setiap perubahan status.',
  },
];

const BIJAK = [
  {
    judul: 'Adukan hanya yang Anda lihat nyata',
    isi: 'Laporkan persoalan di sekitar Anda (jalan rusak, banjir, sampah, penerangan mati, fasilitas rusak). Bukan rumor, bukan gosip, dan bukan aduan palsu.',
  },
  {
    judul: 'Tulis sejelas mungkin',
    isi: 'Judul dan deskripsi yang spesifik (lokasi persis, kapan terjadi, seberapa mendesak) membantu petugas bertindak lebih cepat.',
  },
  {
    judul: 'Foto yang jelas, lokasi akurat',
    isi: 'Foto tampak keseluruhan objek, tidak buram, dan koordinat yang benar-benar menunjuk ke tempat kejadian.',
  },
  {
    judul: 'Tidak mengandung ujaran kebencian',
    isi: 'Hindari umpatan, SARA, fitnah, atau fitnah perorangan. Fokus pada persoalan, bukan menyerang orang.',
  },
  {
    judul: 'Jangan spam',
    isi: 'Satu persoalan, satu aduan. Aduan duplikat memperlambat penanganan aduan warga lain yang lebih mendesak.',
  },
  {
    judul: 'Dukung aduan warga lain dengan jujur',
    isi: 'Gunakan tombol Dukung untuk aduan yang benar-benar penting. Dukungan palsu mengalahkan prioritas nyata.',
  },
  {
    judul: 'Wariskan etika digital ini',
    isi: 'Adukan sekali, pantau dengan sabar. Jangan menuntut di luar jalur resmi — SIGAP bekerja dengan prosedur, bukan teriakan.',
  },
];

export default function PanduanPage() {
  return (
    <div className="min-h-screen text-ink">
      <div className="sticky top-3 z-40 px-3 sm:px-6">
        <header className="mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full border border-white/85 bg-white/80 px-5 shadow-[0_12px_35px_-12px_rgba(15,38,92,0.14)] backdrop-blur-xl sm:px-6">
          <SigapLogo href="/" size="sm" variant="dark" />
          <div className="flex items-center gap-2.5">
            <Link
              href="/register"
              className="hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-secondary transition-colors hover:text-ink sm:inline-flex"
            >
              Daftar
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-5 py-2 text-xs font-bold text-white shadow-sm shadow-blue-900/20 transition-all hover:brightness-110"
            >
              Masuk
            </Link>
          </div>
        </header>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Hero Intro */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0B1E47] via-[#112B63] to-[#1D4ED8] p-7 text-white shadow-[0_20px_50px_-15px_rgba(11,30,71,0.38)] sm:p-10">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#FBBF24]/20 blur-3xl"
            aria-hidden="true"
          />
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300 backdrop-blur-md">
            Panduan Warga · Kota Surabaya
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Cara menggunakan SIGAP dengan bijak
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/85 sm:text-base">
            SIGAP adalah kanal resmi Pemerintah Kota Surabaya untuk menyalurkan aduan warga.
            Agar setiap aduan bisa ditindaklanjuti dengan cepat dan adil, gunakan SIGAP sesuai
            panduan berikut.
          </p>
        </section>

        {/* Cara Kerja Bento 4-Col */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold tracking-tight text-ink">Cara kerja SIGAP</h2>
            <p className="mt-1 text-sm text-secondary">
              Empat langkah sederhana dari pembuatan laporan hingga penanganan tuntas.
            </p>
          </div>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CARA_KERJA.map((item) => (
              <li
                key={item.judul}
                className="sigap-glass-card sigap-card-hover flex flex-col justify-between rounded-[24px] p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50 to-indigo-100 text-xs font-extrabold text-brand">
                      {item.num}
                    </span>
                    <span className="text-3xl font-black tracking-tight text-slate-200/90 tabular-nums">
                      {item.num}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink">{item.judul}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-secondary sm:text-sm">
                    {item.isi}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Etika Berpartisipasi */}
        <section className="mt-12">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold tracking-tight text-ink">Etika berpartisipasi</h2>
            <p className="mt-1 text-sm text-secondary">
              Prinsip pelaporan agar prioritas lapangan tetap akurat dan bermanfaat untuk semua warga.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BIJAK.map((item, idx) => (
              <li
                key={item.judul}
                className="sigap-glass-card sigap-card-hover rounded-[24px] p-5"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-xs font-extrabold text-amber-700 border border-amber-200/70">
                  {idx + 1}
                </span>
                <h3 className="mt-3 text-sm font-bold text-ink">{item.judul}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-secondary">{item.isi}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Bantuan & CTA */}
        <section className="mt-10 grid gap-5 lg:grid-cols-12">
          <div className="sigap-glass-card rounded-[28px] p-6 lg:col-span-7">
            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand">
              Pusat Bantuan
            </span>
            <h2 className="mt-3 text-lg font-extrabold text-ink">Butuh bantuan?</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-secondary">
              Jika akun Anda mengalami kendala (aduan tidak bergerak, verifikasi ditolak, atau lupa
              kata sandi), hubungi admin SIGAP melalui email{' '}
              <span className="font-semibold text-ink">saran@surabaya.go.id</span> atau datang ke
              Balai Kota Surabaya.
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-[28px] bg-gradient-to-br from-[#0B1E47] to-[#1D4ED8] p-6 text-white shadow-[0_18px_40px_-12px_rgba(11,30,71,0.35)] lg:col-span-5">
            <div>
              <h2 className="text-lg font-extrabold">Siap melaporkan masalah di sekitar Anda?</h2>
              <p className="mt-1 text-xs text-blue-100/85">
                Buat akun warga dan verifikasi domisili Surabaya Anda dalam hitungan menit.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="rounded-full bg-gradient-to-r from-[#FBBF24] to-[#F5B731] px-5 py-2.5 text-sm font-bold text-[#0B1E47] shadow-md transition-all hover:brightness-105"
              >
                Daftar sekarang
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
              >
                Kembali masuk
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
