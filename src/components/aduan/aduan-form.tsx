'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AduanMap } from '@/src/components/map/aduan-map';
import {
  SimilarAduanModal,
  type AduanSerupaItem,
} from '@/src/components/aduan/similar-aduan-modal';

type Option = { id: number; nama: string };

type AduanFormProps = {
  kategori: Option[];
  kecamatan: Option[];
  instansi: Option[];
  defaultKecamatanId: number | null;
};

const MAX_PHOTOS = 3;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

type ReverseGeocodeResponse = {
  ok?: boolean;
  candidates?: string[];
  detectedLabel?: string;
  displayName?: string;
  error?: string;
};

// Centroid 31 kecamatan Surabaya untuk fallback Haversine
const KECAMATAN_CENTROIDS: { nama: string; lat: number; lng: number }[] = [
  { nama: 'Asemrowo', lat: -7.2371, lng: 112.6872 },
  { nama: 'Benowo', lat: -7.2548, lng: 112.6367 },
  { nama: 'Bubutan', lat: -7.2458, lng: 112.7281 },
  { nama: 'Bulak', lat: -7.2167, lng: 112.7917 },
  { nama: 'Dukuh Pakis', lat: -7.2871, lng: 112.7076 },
  { nama: 'Gayungan', lat: -7.3372, lng: 112.7295 },
  { nama: 'Genteng', lat: -7.2578, lng: 112.7375 },
  { nama: 'Gubeng', lat: -7.2706, lng: 112.7572 },
  { nama: 'Gunung Anyar', lat: -7.3519, lng: 112.8019 },
  { nama: 'Jambangan', lat: -7.3444, lng: 112.7044 },
  { nama: 'Karang Pilang', lat: -7.3425, lng: 112.6797 },
  { nama: 'Kenjeran', lat: -7.2186, lng: 112.7769 },
  { nama: 'Krembangan', lat: -7.2283, lng: 112.7272 },
  { nama: 'Lakarsantri', lat: -7.3131, lng: 112.6481 },
  { nama: 'Mulyorejo', lat: -7.2644, lng: 112.7853 },
  { nama: 'Pabean Cantikan', lat: -7.2228, lng: 112.7375 },
  { nama: 'Pakal', lat: -7.2572, lng: 112.6181 },
  { nama: 'Rungkut', lat: -7.3231, lng: 112.7819 },
  { nama: 'Sambikerep', lat: -7.2794, lng: 112.6567 },
  { nama: 'Sawahan', lat: -7.2878, lng: 112.7236 },
  { nama: 'Semampir', lat: -7.2311, lng: 112.7558 },
  { nama: 'Simokerto', lat: -7.2456, lng: 112.7483 },
  { nama: 'Sukolilo', lat: -7.2919, lng: 112.7961 },
  { nama: 'Sukomanunggal', lat: -7.2706, lng: 112.6967 },
  { nama: 'Tambaksari', lat: -7.2522, lng: 112.7675 },
  { nama: 'Tandes', lat: -7.2619, lng: 112.6719 },
  { nama: 'Tegalsari', lat: -7.2756, lng: 112.7347 },
  { nama: 'Tenggilis Mejoyo', lat: -7.3317, lng: 112.7636 },
  { nama: 'Wiyung', lat: -7.3156, lng: 112.6908 },
  { nama: 'Wonocolo', lat: -7.3331, lng: 112.7378 },
  { nama: 'Wonokromo', lat: -7.3053, lng: 112.7336 },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Normalisasi nama kecamatan: hapus awalan, huruf kecil, hapus tanda baca. */
function normalisasiNamaKecamatan(nama: string): string {
  return nama
    .replace(/^(?:kecamatan|kec)\.?\s*/i, '')
    .trim()
    .toLocaleLowerCase('id')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Versi tanpa spasi — untuk mendeteksi "Karangpilang" ↔ "Karang Pilang". */
function tanpaSpasi(nama: string): string {
  return normalisasiNamaKecamatan(nama).replace(/\s/g, '');
}

function pesanGeolocationError(error: GeolocationPositionError): string {
  switch (error.code) {
    case GeolocationPositionError.PERMISSION_DENIED:
      return 'Izin lokasi ditolak. Aktifkan izin lokasi di browser, atau isi koordinat secara manual.';
    case GeolocationPositionError.POSITION_UNAVAILABLE:
      return 'Lokasi tidak tersedia dari perangkat. Coba lagi, atau isi koordinat secara manual.';
    case GeolocationPositionError.TIMEOUT:
      return 'Deteksi lokasi memakan waktu terlalu lama. Coba lagi, atau isi koordinat secara manual.';
    default:
      return 'Tidak dapat membaca lokasi. Coba lagi, atau isi koordinat secara manual.';
  }
}

export function AduanForm({ kategori, kecamatan, instansi, defaultKecamatanId }: AduanFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const geocodeRequestRef = useRef(0);
  const similarRequestRef = useRef(0);
  const bypassSimilarRef = useRef(false);
  const dismissedSignatureRef = useRef('');

  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [kategoriId, setKategoriId] = useState('');
  const [instansiId, setInstansiId] = useState('');
  const [kecamatanId, setKecamatanId] = useState(
    defaultKecamatanId ? String(defaultKecamatanId) : '',
  );
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [locationInfo, setLocationInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [similarAduan, setSimilarAduan] = useState<AduanSerupaItem[]>([]);
  const [showSimilarModal, setShowSimilarModal] = useState(false);
  const [similarFromSubmit, setSimilarFromSubmit] = useState(false);

  async function cekAduanSerupa(params: {
    lat: string;
    lng: string;
    kategoriId: string;
    kecamatanId: string;
    judul: string;
  }): Promise<AduanSerupaItem[]> {
    const query = new URLSearchParams();
    if (params.lat && params.lng) {
      query.set('lat', params.lat);
      query.set('lng', params.lng);
    }
    if (params.kategoriId) query.set('kategoriId', params.kategoriId);
    if (params.kecamatanId) query.set('kecamatanId', params.kecamatanId);
    if (params.judul.trim()) query.set('judul', params.judul.trim());

    const response = await fetch(`/api/aduan/serupa?${query.toString()}`, {
      cache: 'no-store',
    });
    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; serupa?: AduanSerupaItem[] }
      | null;
    if (!response.ok || !data?.ok || !Array.isArray(data.serupa)) return [];
    return data.serupa;
  }

  useEffect(() => {
    const hasCoords =
      latitude !== '' &&
      longitude !== '' &&
      Number.isFinite(Number(latitude)) &&
      Number.isFinite(Number(longitude));
    const hasCriteria = judul.trim().length >= 5 && (Boolean(kategoriId) || Boolean(kecamatanId));

    if (!hasCoords && !hasCriteria) {
      return;
    }

    const requestId = ++similarRequestRef.current;
    const timer = window.setTimeout(async () => {
      try {
        const hasil = await cekAduanSerupa({
          lat: latitude,
          lng: longitude,
          kategoriId,
          kecamatanId,
          judul,
        });
        if (requestId !== similarRequestRef.current) return;
        setSimilarAduan(hasil);
        const signature = hasil.map((item) => item.id).join(',');
        if (
          hasil.length > 0 &&
          signature !== dismissedSignatureRef.current &&
          !bypassSimilarRef.current
        ) {
          setSimilarFromSubmit(false);
          setShowSimilarModal(true);
        }
      } catch {
        // Abaikan kegagalan deteksi pasif agar tidak mengganggu pengisian form.
      }
    }, 600);

    return () => {
      window.clearTimeout(timer);
    };
  }, [latitude, longitude, kategoriId, kecamatanId, judul]);

  function handleFilesChange(event: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const selected = Array.from(event.target.files ?? []);
    if (selected.length > MAX_PHOTOS) {
      event.target.value = '';
      setError(`Foto maksimal ${MAX_PHOTOS} berkas.`);
      return;
    }
    for (const file of selected) {
      if (!PHOTO_TYPES.includes(file.type)) {
        event.target.value = '';
        setError('Foto harus JPG, PNG, atau WebP.');
        return;
      }
      if (file.size > MAX_SIZE) {
        event.target.value = '';
        setError('Ukuran tiap foto maksimal 5 MB.');
        return;
      }
      if (file.size === 0) {
        event.target.value = '';
        setError('Ada berkas kosong. Pilih foto lain.');
        return;
      }
    }
    setFiles(selected);
  }

  async function syncKecamatan(lat: number, lng: number) {
    const requestId = ++geocodeRequestRef.current;
    setIsGeocoding(true);
    setLocationInfo(null);

    try {
      const url = `/api/geocode/reverse?lat=${encodeURIComponent(lat.toFixed(6))}&lng=${encodeURIComponent(lng.toFixed(6))}`;
      const response = await fetch(url, { cache: 'no-store' });
      const data = (await response.json().catch(() => null)) as ReverseGeocodeResponse | null;

      if (requestId !== geocodeRequestRef.current) return;

      if (!response.ok || !data?.ok) {
        setKecamatanId('');
        setLocationInfo(
          'Gagal mendeteksi kecamatan dari koordinat. Silakan pilih kecamatan secara manual.',
        );
        return;
      }

      const candidates = data.candidates ?? [];
      const detectedLabel = (data.detectedLabel ?? '').trim();

      // Coba cocokkan setiap kandidat ke opsi dropdown kecamatan
      let matched: Option | undefined;
      for (const candidate of candidates) {
        const kunci = normalisasiNamaKecamatan(candidate);
        const kunciTanpaSpasi = tanpaSpasi(candidate);
        const found = kecamatan.find((item) => {
          const itemNorm = normalisasiNamaKecamatan(item.nama);
          const itemTanpaSpasi = tanpaSpasi(item.nama);
          return itemNorm === kunci || itemTanpaSpasi === kunciTanpaSpasi;
        });
        if (found) {
          matched = found;
          break;
        }
      }

      if (matched) {
        setKecamatanId(String(matched.id));
        setLocationInfo(`Kecamatan terdeteksi: ${matched.nama}.`);
        return;
      }

      // Fallback Haversine: cari kecamatan Surabaya terdekat berdasarkan koordinat
      let nearest: { nama: string; dist: number } | null = null;
      for (const centroid of KECAMATAN_CENTROIDS) {
        const dist = haversineKm(lat, lng, centroid.lat, centroid.lng);
        if (!nearest || dist < nearest.dist) {
          nearest = { nama: centroid.nama, dist };
        }
      }

      if (nearest) {
        // Cocokkan nama centroid ke opsi dropdown
        const nearestMatch = kecamatan.find((item) => {
          const itemTanpaSpasi = tanpaSpasi(item.nama);
          const nearestTanpaSpasi = tanpaSpasi(nearest!.nama);
          return (
            normalisasiNamaKecamatan(item.nama) === normalisasiNamaKecamatan(nearest!.nama) ||
            itemTanpaSpasi === nearestTanpaSpasi
          );
        });

        if (nearestMatch) {
          setKecamatanId(String(nearestMatch.id));
          const areaLabel = detectedLabel || 'area ini';
          setLocationInfo(
            `Area ${areaLabel} — kecamatan otomatis diarahkan ke ${nearestMatch.nama}, silakan ubah jika perlu.`,
          );
          return;
        }
      }

      // Tidak ada yang cocok sama sekali
      setKecamatanId('');
      setLocationInfo(
        detectedLabel
          ? `Lokasi terdeteksi di ${detectedLabel}, tidak termasuk kecamatan terdaftar. Silakan pilih kecamatan secara manual.`
          : 'Kecamatan tidak terdeteksi dari koordinat. Silakan pilih kecamatan secara manual.',
      );
    } catch {
      if (requestId !== geocodeRequestRef.current) return;
      setKecamatanId('');
      setLocationInfo(
        'Gagal mendeteksi kecamatan dari koordinat. Silakan pilih kecamatan secara manual.',
      );
    } finally {
      if (requestId === geocodeRequestRef.current) setIsGeocoding(false);
    }
  }

  function handleLocate() {
    if (!('geolocation' in navigator)) {
      setError('Perangkat Anda tidak mendukung deteksi lokasi. Isi koordinat secara manual.');
      return;
    }
    setIsLocating(true);
    setError(null);
    setLocationInfo(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLatitude(lat.toFixed(6));
        setLongitude(lng.toFixed(6));
        try {
          await syncKecamatan(lat, lng);
        } finally {
          setIsLocating(false);
        }
      },
      (geoError) => {
        setIsLocating(false);
        setError(pesanGeolocationError(geoError));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }

  async function kirimAduan() {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const body = new FormData();
      body.append('judul', judul.trim());
      body.append('deskripsi', deskripsi.trim());
      body.append('kategoriId', kategoriId);
      body.append('kecamatanId', kecamatanId);
      if (instansiId) body.append('instansiId', instansiId);
      body.append('latitude', latitude);
      body.append('longitude', longitude);
      for (const file of files) body.append('foto', file);

      const response = await fetch('/api/aduan', { method: 'POST', body });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; message?: string; aduan?: { id: number } }
        | null;

      if (!response.ok || !data?.ok) {
        setError(
          data?.error ??
            `Gagal mengirim aduan (kode ${response.status}). Coba lagi, atau lihat pesan error di terminal server.`,
        );
        return;
      }

      setSuccess(data.message ?? 'Aduan berhasil dikirim.');
      router.push(data.aduan?.id ? `/warga/aduan/${data.aduan.id}` : '/warga/aduan');
      router.refresh();
    } catch {
      setError('Koneksi ke server gagal. Periksa jaringan Anda dan coba lagi.');
    } finally {
      setIsLoading(false);
      bypassSimilarRef.current = false;
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    if (judul.trim().length < 5) {
      setError('Judul minimal 5 karakter.');
      return;
    }
    if (deskripsi.trim().length < 10) {
      setError('Deskripsi minimal 10 karakter.');
      return;
    }
    if (!kategoriId) {
      setError('Pilih kategori aduan.');
      return;
    }
    if (!kecamatanId) {
      setError('Pilih kecamatan.');
      return;
    }
    if (!latitude || !longitude) {
      setError('Lokasi aduan wajib diisi. Gunakan tombol ambil lokasi atau isi manual.');
      return;
    }
    if (files.length === 0) {
      setError('Lampirkan minimal 1 foto aduan.');
      return;
    }

    if (!bypassSimilarRef.current) {
      const hasil = await cekAduanSerupa({
        lat: latitude,
        lng: longitude,
        kategoriId,
        kecamatanId,
        judul,
      }).catch(() => [] as AduanSerupaItem[]);

      if (hasil.length > 0) {
        setSimilarAduan(hasil);
        setSimilarFromSubmit(true);
        setShowSimilarModal(true);
        return;
      }
    }

    await kirimAduan();
  }

  const inputClass = 'sigap-input';

  return (
    <div className="space-y-5">
      {error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {error}
        </p>
      ) : null}

      {success ? (
        <p
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {success}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="judul" className="mb-1.5 block text-sm font-semibold text-ink">
            Judul aduan
          </label>
          <input
            id="judul"
            name="judul"
            type="text"
            required
            value={judul}
            onChange={(event) => setJudul(event.target.value)}
            placeholder="Contoh: Jalan berlubang di depan gang"
            disabled={isLoading}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="deskripsi" className="mb-1.5 block text-sm font-semibold text-ink">
            Deskripsi
          </label>
          <textarea
            id="deskripsi"
            name="deskripsi"
            required
            rows={5}
            value={deskripsi}
            onChange={(event) => setDeskripsi(event.target.value)}
            placeholder="Ceritakan kejadiannya: kapan, di mana, dan dampaknya untuk warga."
            disabled={isLoading}
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-muted">Minimal 10 karakter.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kategoriId" className="mb-1.5 block text-sm font-semibold text-ink">
              Kategori
            </label>
            <select
              id="kategoriId"
              name="kategoriId"
              required
              value={kategoriId}
              onChange={(event) => setKategoriId(event.target.value)}
              disabled={isLoading || kategori.length === 0}
              className={inputClass}
            >
              <option value="">{kategori.length === 0 ? 'Belum tersedia' : 'Pilih kategori'}</option>
              {kategori.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="instansiId" className="mb-1.5 block text-sm font-semibold text-ink">
              Instansi <span className="font-normal text-muted">(opsional)</span>
            </label>
            <select
              id="instansiId"
              name="instansiId"
              value={instansiId}
              onChange={(event) => setInstansiId(event.target.value)}
              disabled={isLoading || instansi.length === 0}
              className={inputClass}
            >
              <option value="">{instansi.length === 0 ? 'Belum tersedia' : 'Pilih instansi'}</option>
              {instansi.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="kecamatanId" className="mb-1.5 block text-sm font-semibold text-ink">
              Kecamatan
            </label>
            <select
              id="kecamatanId"
              name="kecamatanId"
              required
              value={kecamatanId}
              onChange={(event) => setKecamatanId(event.target.value)}
              disabled={isLoading || kecamatan.length === 0}
              className={inputClass}
            >
              <option value="">
                {kecamatan.length === 0 ? 'Belum tersedia' : 'Pilih kecamatan'}
              </option>
              {kecamatan.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="rounded-2xl border border-blue-100/80 bg-blue-50/50 p-5">
          <legend className="rounded-full border border-blue-200/70 bg-white px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-brand">
            Lokasi aduan
          </legend>

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleLocate}
              disabled={isLoading || isLocating || isGeocoding}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-900/15 transition-all hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {isLocating ? (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="7" />
                  <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
                </svg>
              )}
              <span>{isLocating ? 'Mendeteksi lokasi...' : 'Ambil lokasi saya'}</span>
            </button>
            {latitude && longitude ? (
              <a
                href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand transition-colors hover:bg-blue-50"
              >
                Lihat di peta →
              </a>
            ) : (
              <span className="text-xs text-muted">Izin lokasi akan diminta browser.</span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="latitude" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                Latitude
              </label>
              <input
                id="latitude"
                name="latitude"
                type="text"
                inputMode="decimal"
                required
                value={latitude}
                onChange={(event) => setLatitude(event.target.value)}
                placeholder="Contoh: -7.2575"
                disabled={isLoading}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="longitude" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                Longitude
              </label>
              <input
                id="longitude"
                name="longitude"
                type="text"
                inputMode="decimal"
                required
                value={longitude}
                onChange={(event) => setLongitude(event.target.value)}
                placeholder="Contoh: 112.7521"
                disabled={isLoading}
                className={inputClass}
              />
            </div>
          </div>

          {isGeocoding ? (
            <p
              role="status"
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-brand shadow-xs"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand" aria-hidden="true" />
              Mendeteksi kecamatan dari koordinat...
            </p>
          ) : locationInfo ? (
            <p
              role="status"
              className="mt-3 rounded-xl border border-blue-200/70 bg-white/90 px-3.5 py-2 text-xs font-medium text-secondary"
            >
              {locationInfo}
            </p>
          ) : null}

          <div className="mt-4">
            <p className="mb-1 text-sm font-semibold text-ink">Pilih di peta</p>
            <p className="mb-2.5 text-xs text-muted">
              Klik di peta untuk mengisi koordinat, atau gunakan tombol ambil lokasi di atas.
            </p>
            <AduanMap
              points={
                latitude &&
                longitude &&
                Number.isFinite(Number(latitude)) &&
                Number.isFinite(Number(longitude))
                  ? [
                      {
                        id: 0,
                        latitude: Number(latitude),
                        longitude: Number(longitude),
                        judul: 'Lokasi aduan',
                        nomorTiket: '-',
                        kecamatanNama: '-',
                      },
                    ]
                  : []
              }
              height={260}
              onPick={(lat, lng) => {
                setLatitude(lat.toFixed(6));
                setLongitude(lng.toFixed(6));
                setError(null);
                void syncKecamatan(lat, lng);
              }}
            />
          </div>
        </fieldset>

        <div>
          <label htmlFor="foto" className="mb-1.5 block text-sm font-semibold text-ink">
            Foto bukti
          </label>
          <label
            htmlFor="foto"
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/30 p-5 text-center transition-colors hover:border-brand/60 hover:bg-blue-50/60"
          >
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-brand">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-ink">
              Pilih hingga {MAX_PHOTOS} foto bukti (JPG, PNG, WebP)
            </span>
            <span className="mt-1 text-xs text-muted">
              Maksimal 5 MB per berkas · Klik area ini untuk memilih foto
            </span>
            <input
              ref={fileInputRef}
              id="foto"
              name="foto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFilesChange}
              disabled={isLoading}
              className="sr-only"
            />
          </label>

          {files.length > 0 ? (
            <ul className="mt-3 space-y-1.5">
              {files.map((file) => (
                <li
                  key={`${file.name}-${file.size}`}
                  className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-2 text-xs font-medium text-ink"
                >
                  <span className="truncate">{file.name}</span>
                  <span className="shrink-0 font-mono text-muted">
                    {(file.size / 1024 / 1024).toFixed(1)} MB
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {similarAduan.length > 0 && !showSimilarModal ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900 sm:text-sm">
            <p className="font-medium">
              Ditemukan <strong>{similarAduan.length}</strong> aduan serupa di sekitar lokasi ini.
              Anda dapat mendukung aduan yang sudah ada.
            </p>
            <button
              type="button"
              onClick={() => {
                setSimilarFromSubmit(false);
                setShowSimilarModal(true);
              }}
              className="cursor-pointer rounded-full bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
            >
              Lihat aduan serupa
            </button>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0B1E47] to-[#1D4ED8] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(29,78,216,0.45)] transition-all hover:-translate-y-0.5 hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isLoading ? 'Mengirim aduan...' : 'Kirim aduan'}
        </button>
      </form>

      {showSimilarModal && similarAduan.length > 0 ? (
        <SimilarAduanModal
          items={similarAduan}
          isFromSubmit={similarFromSubmit}
          onClose={() => {
            dismissedSignatureRef.current = similarAduan.map((item) => item.id).join(',');
            setShowSimilarModal(false);
            setSimilarFromSubmit(false);
          }}
          onContinueCreate={() => {
            dismissedSignatureRef.current = similarAduan.map((item) => item.id).join(',');
            bypassSimilarRef.current = true;
            const shouldSubmit = similarFromSubmit;
            setShowSimilarModal(false);
            setSimilarFromSubmit(false);
            if (shouldSubmit) {
              void kirimAduan();
            }
          }}
          onItemUpdated={(aduanId, sudahUpvote, totalUpvote) => {
            setSimilarAduan((prev) =>
              prev.map((item) =>
                item.id === aduanId ? { ...item, sudahUpvote, totalUpvote } : item,
              ),
            );
          }}
        />
      ) : null}
    </div>
  );
}