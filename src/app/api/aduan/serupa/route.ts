import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';
import { getSessionUser } from '@/src/lib/auth/session';

const STOPWORDS = new Set([
  'yang',
  'dan',
  'atau',
  'untuk',
  'dari',
  'pada',
  'dengan',
  'di',
  'ke',
  'ada',
  'ini',
  'itu',
  'saya',
  'kami',
  'kita',
  'juga',
  'tidak',
  'sudah',
  'belum',
  'akan',
  'bisa',
  'mohon',
  'tolong',
  'aduan',
  'lapor',
  'laporan',
  'area',
  'sekitar',
  'depan',
  'dekat',
  'jalan',
]);

function haversineMeter(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function tokenize(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  return new Set(tokens);
}

function countOverlap(a: Set<string>, b: Set<string>): number {
  let count = 0;
  for (const token of a) {
    if (b.has(token)) count += 1;
  }
  return count;
}

export async function GET(request: Request) {
  const viewer = await getSessionUser();
  if (!viewer) {
    return NextResponse.json({ ok: false, error: 'Harus login terlebih dahulu' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const latRaw = searchParams.get('lat');
  const lngRaw = searchParams.get('lng');
  const kategoriIdRaw = searchParams.get('kategoriId');
  const kecamatanIdRaw = searchParams.get('kecamatanId');
  const judul = (searchParams.get('judul') ?? '').trim();

  const lat = latRaw !== null && latRaw !== '' ? Number(latRaw) : NaN;
  const lng = lngRaw !== null && lngRaw !== '' ? Number(lngRaw) : NaN;
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  const kategoriId = kategoriIdRaw ? Number(kategoriIdRaw) : 0;
  const kecamatanId = kecamatanIdRaw ? Number(kecamatanIdRaw) : 0;

  if (!hasCoords && !kategoriId && !kecamatanId && judul.length < 3) {
    return NextResponse.json({ ok: true, serupa: [] });
  }

  try {
    const [allAduan, kategoriList, kecamatanList, userUpvotes] = await Promise.all([
      db.orm.public.Aduan.all(),
      db.orm.public.Kategori.all(),
      db.orm.public.Kecamatan.all(),
      db.orm.public.Upvote.where({ userId: viewer.id }).all(),
    ]);

    const kategoriMap = new Map(kategoriList.map((k) => [k.id, k.nama]));
    const kecamatanMap = new Map(kecamatanList.map((k) => [k.id, k.nama]));
    const upvotedIds = new Set(userUpvotes.map((u) => u.aduanId));
    const queryTokens = tokenize(judul);
    const hasJalanKeyword = judul.toLowerCase().includes('jalan');

    const matches = allAduan
      .filter((row) => row.status !== 'Ditolak' && row.status !== 'Selesai')
      .map((row) => {
        const jarakMeter =
          hasCoords && Number.isFinite(Number(row.latitude)) && Number.isFinite(Number(row.longitude))
            ? Math.round(haversineMeter(lat, lng, Number(row.latitude), Number(row.longitude)))
            : null;
        const sameKategori = kategoriId > 0 && row.kategoriId === kategoriId;
        const sameKecamatan = kecamatanId > 0 && row.kecamatanId === kecamatanId;

        const targetTokens = tokenize(`${row.judul} ${row.deskripsi}`);
        let keywordOverlap = queryTokens.size > 0 ? countOverlap(queryTokens, targetTokens) : 0;
        if (hasJalanKeyword && row.judul.toLowerCase().includes('jalan')) {
          keywordOverlap += 1;
        }

        const isNearby = jarakMeter !== null && jarakMeter <= 1000;
        const isVeryClose = jarakMeter !== null && jarakMeter <= 500;

        const cocok =
          (isNearby && (sameKategori || keywordOverlap >= 1)) ||
          isVeryClose ||
          (sameKecamatan && sameKategori && (queryTokens.size === 0 || keywordOverlap >= 1)) ||
          (sameKecamatan && keywordOverlap >= 2);

        if (!cocok) return null;

        return {
          id: row.id,
          nomorTiket: row.nomorTiket,
          judul: row.judul,
          status: row.status,
          totalUpvote: row.totalUpvote,
          kategoriNama: kategoriMap.get(row.kategoriId) ?? '-',
          kecamatanNama: kecamatanMap.get(row.kecamatanId) ?? '-',
          jarakMeter,
          sudahUpvote: upvotedIds.has(row.id),
          adalahMilikSendiri: row.pelaporId === viewer.id,
          _score:
            (isVeryClose ? 100 : isNearby ? 60 : 0) +
            (sameKategori ? 40 : 0) +
            (sameKecamatan ? 20 : 0) +
            keywordOverlap * 15,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => {
        if (a.jarakMeter !== null && b.jarakMeter !== null && a.jarakMeter !== b.jarakMeter) {
          return a.jarakMeter - b.jarakMeter;
        }
        if (b._score !== a._score) return b._score - a._score;
        return b.totalUpvote - a.totalUpvote;
      })
      .slice(0, 5)
      .map((item) => ({
        id: item.id,
        nomorTiket: item.nomorTiket,
        judul: item.judul,
        status: item.status,
        totalUpvote: item.totalUpvote,
        kategoriNama: item.kategoriNama,
        kecamatanNama: item.kecamatanNama,
        jarakMeter: item.jarakMeter,
        sudahUpvote: item.sudahUpvote,
        adalahMilikSendiri: item.adalahMilikSendiri,
      }));

    return NextResponse.json({ ok: true, serupa: matches });
  } catch (error) {
    console.error('GET /api/aduan/serupa gagal:', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal memeriksa aduan serupa.' },
      { status: 503 },
    );
  }
}

