'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'sigap_onboarding_seen_v1';

const SLIDES = [
  {
    title: 'Selamat datang di SIGAP',
    body: 'Satu kanal resmi dari Pemerintah Kota Surabaya untuk melaporkan persoalan di sekitar Anda — jalan rusak, banjir, sampah, penerangan mati — dan memantau langsung bagaimana aduan Anda ditindaklanjuti.',
  },
  {
    title: 'Cara kerja SIGAP',
    body: 'Empat langkah sederhana: (1) Daftar dan verifikasi domisili dengan KTP, (2) buat aduan dengan foto dan lokasi, (3) aduan diteruskan ke kecamatan/instansi terkait, (4) petugas menindaklanjuti dan status berubah sampai selesai.',
  },
  {
    title: 'Dukung warga lain',
    body: 'Di Laporan Publik Anda bisa melihat aduan warga Surabaya lain dan mendukung yang paling penting dengan fitur Dukung. Makin banyak dukungan, makin diprioritaskan oleh petugas.',
  },
  {
    title: 'Gunakan dengan bijak',
    body: 'Tulis aduan sesuai fakta dan tidak mengandung ujaran kebencian. Sertakan foto yang jelas dan lokasi yang akurat. Jangan spam atau membuat aduan palsu — itu merugikan warga lain yang butuh ditindaklanjuti.',
  },
] as const;

export function OnboardingModal() {
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    if (window.localStorage.getItem(STORAGE_KEY) === '1') return;
    const timer = window.setTimeout(() => setStep(0), 0);
    return () => window.clearTimeout(timer);
  }, []);

  function close() {
    window.localStorage.setItem(STORAGE_KEY, '1');
    setStep(null);
  }

  if (step === null) return null;

  const slide = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan singkat SIGAP"
    >
      <div className="absolute inset-0 bg-[#0B1E47]/70 backdrop-blur-sm" onClick={close} />

      <div className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/85 bg-white/95 shadow-[0_24px_60px_-15px_rgba(11,30,71,0.35)] backdrop-blur-xl">
        <div className="relative h-40 w-full">
          <Image
            src="/images/pexels-pamanjoe-21896936.jpg"
            alt="Skyline Kota Surabaya"
            fill
            sizes="100vw"
            className="object-cover object-[50%_45%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E47] via-[#112B63]/55 to-transparent" />
          <span className="absolute bottom-3.5 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300 backdrop-blur-md border border-white/15">
            Panduan Singkat
          </span>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-semibold text-muted">
              {step + 1} dari {SLIDES.length}
            </p>
            <button
              type="button"
              onClick={close}
              className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold text-muted transition-colors hover:bg-slate-100 hover:text-ink"
            >
              Lewati
            </button>
          </div>

          <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-ink">{slide.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-secondary">{slide.body}</p>

          <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
            {SLIDES.map((_, index) => (
              <span
                key={index}
                className={`h-1.5 rounded-full transition-all ${
                  index === step ? 'w-7 bg-brand' : 'w-1.5 bg-slate-200'
                }`}
              />
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, (s ?? 0) - 1))}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-slate-50 hover:text-ink"
              >
                Kembali
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={() => (isLast ? close() : setStep((s) => (s ?? 0) + 1))}
              className="cursor-pointer rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-900/20 hover:brightness-110"
            >
              {isLast ? 'Mulai menggunakan SIGAP' : 'Lanjut'}
            </button>
          </div>

          <Link
            href="/panduan"
            onClick={close}
            className="mt-4 inline-block text-xs font-semibold text-brand hover:underline"
          >
            Baca panduan lengkap →
          </Link>
        </div>
      </div>
    </div>
  );
}
