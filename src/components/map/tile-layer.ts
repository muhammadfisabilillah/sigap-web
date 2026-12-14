import type { Map as LeafletMap } from 'leaflet';

type LeafletNamespace = typeof import('leaflet');

const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const CARTO_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

/**
 * Memasang basemap tile ke instance Leaflet:
 * - Memakai CARTO jika `NEXT_PUBLIC_CARTO_API_KEY` diset, dengan fallback otomatis ke OpenStreetMap pada `tileerror`.
 * - Secara default langsung memakai OpenStreetMap standar tanpa API key.
 */
export function attachBaseTileLayer(L: LeafletNamespace, map: LeafletMap): void {
  const cartoApiKey = process.env.NEXT_PUBLIC_CARTO_API_KEY?.trim();

  if (cartoApiKey) {
    const cartoLayer = L.tileLayer(
      `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoApiKey)}`,
      {
        attribution: CARTO_ATTRIBUTION,
        maxZoom: 19,
        subdomains: 'abcd',
      },
    );

    let didFallback = false;
    cartoLayer.on('tileerror', () => {
      if (didFallback) return;
      didFallback = true;
      if (map.hasLayer(cartoLayer)) {
        map.removeLayer(cartoLayer);
      }
      L.tileLayer(OSM_TILE_URL, {
        attribution: OSM_ATTRIBUTION,
        maxZoom: 19,
      }).addTo(map);
    });

    cartoLayer.addTo(map);
    return;
  }

  L.tileLayer(OSM_TILE_URL, {
    attribution: OSM_ATTRIBUTION,
    maxZoom: 19,
  }).addTo(map);
}
