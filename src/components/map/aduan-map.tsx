'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { attachBaseTileLayer } from './tile-layer';

export type MapPoint = {
  id: number;
  latitude: number | string;
  longitude: number | string;
  judul: string;
  nomorTiket: string;
  kecamatanNama: string;
  status?: string;
  href?: string;
};

type LeafletNamespace = typeof import('leaflet');

const SURABAYA_CENTER: [number, number] = [-7.2575, 112.7521];

export function AduanMap({
  points,
  height = 320,
  className = '',
  onPick,
}: {
  points: MapPoint[];
  height?: number;
  className?: string;
  onPick?: (latitude: number, longitude: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const leafletRef = useRef<LeafletNamespace | null>(null);
  const markerLayerRef = useRef<LayerGroup | null>(null);
  const onPickRef = useRef(onPick);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  // Normalisasi koordinat agar aman jika datang dalam bentuk string/Decimal
  const validPoints = useMemo(
    () =>
      points
        .map((p) => ({
          ...p,
          lat: Number(p.latitude),
          lng: Number(p.longitude),
        }))
        .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng)),
    [points],
  );

  // Kunci stabil agar re-render form (ketik judul/deskripsi) tidak mereset pan/zoom peta
  const pointsKey = useMemo(
    () =>
      validPoints
        .map((p) => `${p.id}:${p.lat}:${p.lng}:${p.judul}:${p.nomorTiket}:${p.href ?? ''}`)
        .join('|'),
    [validPoints],
  );

  // Inisialisasi instance Leaflet satu kali per mount (aman untuk React Strict Mode)
  useEffect(() => {
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    let settleTimer: number | null = null;

    async function initMap() {
      const el = containerRef.current as (HTMLDivElement & { _leaflet_id?: number }) | null;
      if (!el) return;

      const L = (await import('leaflet')).default;
      if (cancelled || !containerRef.current) return;

      // Bersihkan sisa id Leaflet jika ada dari Strict Mode remount sebelumnya
      if (el._leaflet_id && !mapRef.current) {
        delete el._leaflet_id;
      }

      if (!mapRef.current) {
        const map = L.map(el, { scrollWheelZoom: false });
        mapRef.current = map;
        leafletRef.current = L;

        attachBaseTileLayer(L, map);

        markerLayerRef.current = L.layerGroup().addTo(map);

        map.on('focus', () => map.scrollWheelZoom.enable());
        map.on('blur', () => map.scrollWheelZoom.disable());
        map.on('click', (event: { latlng: { lat: number; lng: number } }) => {
          onPickRef.current?.(event.latlng.lat, event.latlng.lng);
        });

        map.setView(SURABAYA_CENTER, 11);

        // Pastikan ukuran peta terhitung tepat setelah layout & animasi stabil
        window.requestAnimationFrame(() => {
          if (!cancelled && mapRef.current) mapRef.current.invalidateSize();
        });
        settleTimer = window.setTimeout(() => {
          if (!cancelled && mapRef.current) mapRef.current.invalidateSize();
        }, 180);

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => {
            if (!cancelled && mapRef.current) {
              mapRef.current.invalidateSize();
            }
          });
          resizeObserver.observe(el);
        }

        setMapReady(true);
      }
    }

    initMap().catch((err) => {
      console.error('Gagal memuat peta:', err);
    });

    return () => {
      cancelled = true;
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      resizeObserver?.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      markerLayerRef.current = null;
      leafletRef.current = null;
      setMapReady(false);
    };
  }, []);

  // Sinkronkan marker dan posisi kamera saat titik koordinat berubah
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    const layer = markerLayerRef.current;
    if (!mapReady || !map || !L || !layer) return;

    layer.clearLayers();

    if (validPoints.length === 0) {
      map.setView(SURABAYA_CENTER, 11);
      map.invalidateSize();
      return;
    }

    const icon = L.divIcon({
      className: 'sigap-map-dot',
      html: '<span style="display:block;width:16px;height:16px;border-radius:9999px;background:#1d4ed8;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(11,30,71,0.45)"></span>',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
      popupAnchor: [0, -9],
    });

    for (const point of validPoints) {
      const popup = `<strong>${escapeHtml(point.judul)}</strong><br/>${escapeHtml(point.nomorTiket)} · Kec. ${escapeHtml(point.kecamatanNama)}${point.href ? `<br/><a href="${escapeHtml(point.href)}">Lihat detail</a>` : ''}`;
      L.marker([point.lat, point.lng], { icon })
        .addTo(layer)
        .bindPopup(popup);
    }

    if (validPoints.length === 1) {
      map.setView([validPoints[0].lat, validPoints[0].lng], 14);
    } else {
      const bounds = L.latLngBounds(
        validPoints.map((p) => [p.lat, p.lng] as [number, number]),
      );
      map.fitBounds(bounds.pad(0.15));
    }

    map.invalidateSize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, pointsKey]);

  return (
    <div
      style={{ height, minHeight: height }}
      className={`relative z-0 w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100/70 shadow-sm ${className}`}
    >
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Peta lokasi aduan"
      />
    </div>
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
