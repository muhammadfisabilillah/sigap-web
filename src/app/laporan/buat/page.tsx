import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { FormLaporan } from "@/src/components/laporan/FormLaporan";
import { SigapLogo } from "@/src/components/brand/sigap-logo";

export const metadata: Metadata = {
  title: "Buat Laporan Warga | SIGAP Surabaya",
  description:
    "Formulir pembuatan aduan dan laporan masyarakat Kota Surabaya dengan integrasi Geolocation GPS dan Peta Interaktif.",
};

export default function BuatLaporanPage() {
  return (
    <div className="min-h-screen text-ink flex flex-col font-sans relative overflow-x-hidden">
      {/* Floating Glass Header Navigasi SIGAP Surabaya */}
      <div className="sticky top-3 z-30 px-3 sm:px-6">
        <header className="max-w-7xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between rounded-full bg-white/80 backdrop-blur-xl border border-white/85 shadow-[0_12px_35px_-12px_rgba(15,38,92,0.14)]">
          <SigapLogo href="/" size="sm" variant="dark" />

          <nav className="hidden md:flex items-center gap-2 text-xs font-semibold text-secondary">
            <Link
              href="/warga/laporan-publik"
              className="rounded-full px-3.5 py-1.5 hover:bg-slate-100/80 hover:text-ink transition-colors"
            >
              Laporan Publik
            </Link>
            <Link
              href="/warga"
              className="rounded-full px-3.5 py-1.5 hover:bg-slate-100/80 hover:text-ink transition-colors"
            >
              Dasbor
            </Link>
            <Link
              href="/warga/aduan"
              className="rounded-full px-3.5 py-1.5 hover:bg-slate-100/80 hover:text-ink transition-colors"
            >
              Aduan Saya
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand border border-blue-200/70">
              Warga Terverifikasi
            </span>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0B1E47] to-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center select-none shadow-sm ring-2 ring-blue-100">
              RA
            </div>
          </div>
        </header>
      </div>

      {/* Konten Utama */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 relative z-10">
        <div className="mb-6">
          <Link
            href="/warga"
            className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/85 px-4 py-2 text-xs font-bold text-brand shadow-xs backdrop-blur-md hover:bg-blue-50 transition-colors"
          >
            ← Kembali ke Dasbor
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mt-4 tracking-tight">
            Pembuatan Laporan Warga
          </h1>
          <p className="text-secondary text-xs sm:text-sm mt-1">
            Laporkan masalah di sekitar Anda. Titik lokasi GPS akan terdeteksi otomatis dan dipetakan.
          </p>
        </div>

        <div className="sigap-glass-card rounded-[28px] p-6 sm:p-10">
          <FormLaporan />
        </div>
      </main>
    </div>
  );
}
