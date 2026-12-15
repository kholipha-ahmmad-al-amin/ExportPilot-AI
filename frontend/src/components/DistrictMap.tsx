import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

/*
  District discovery map: Leaflet (BSD-2-Clause) plus OpenStreetMap data
  (ODbL, attribution shown on the map). Lazy loaded from Ecosystem.tsx so
  the map code is not in the first bundle. No API key. Tile URL comes from
  the backend district-map payload, so production can move to a tile
  provider with its own terms without a code change. Community tiles are
  best effort with no SLA, see docs/open-source-roadmap.md.
  Marker positions are approximate district centroids, never an address.
  Copy rule for this file: hyphen-minus only, no em dash, no en dash.
*/

export interface DistrictMarker {
  district: string;
  lat: number;
  lng: number;
  total: number;
  producers: number;
  licensed_exporters: number;
  factories: number;
  demo: number;
  quantity_tons: number;
}

interface Props {
  markers: DistrictMarker[];
  tileUrl: string;
  attribution: string;
  lang: string;
  onSelectDistrict: (district: string) => void;
}

const DistrictMap: React.FC<Props> = ({ markers, tileUrl, attribution, lang, onSelectDistrict }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const bn = lang === 'bn';

  useEffect(() => {
    let cancelled = false;
    let map: { remove: () => void } | null = null;
    async function build() {
      try {
        const L = (await import('leaflet')).default;
        if (cancelled || !hostRef.current) return;
        const instance = L.map(hostRef.current, { scrollWheelZoom: false })
          .setView([23.685, 90.3563], 7);
        map = instance;
        L.tileLayer(tileUrl, { attribution, maxZoom: 18 }).addTo(instance);
        markers.forEach((marker) => {
          const radius = Math.min(22, 7 + marker.total * 2);
          const circle = L.circleMarker([marker.lat, marker.lng], {
            radius,
            color: '#006A4E',
            weight: 2,
            fillColor: '#F42A41',
            fillOpacity: 0.55,
          }).addTo(instance);
          const demoNote = marker.demo > 0
            ? (bn ? ` ডেমো অ্যাকাউন্ট: ${marker.demo}টি।` : ` Demo accounts: ${marker.demo}.`)
            : '';
          circle.bindPopup(
            `<strong>${marker.district}</strong><br/>`
            + (bn
              ? `মোট ${marker.total} জন, উৎপাদক ${marker.producers} জন, লাইসেন্সপ্রাপ্ত রপ্তানিকারক ${marker.licensed_exporters} জন, কারখানা ${marker.factories}টি। পরিমাণ ${marker.quantity_tons} টন।${demoNote}`
              : `Total ${marker.total}, producers ${marker.producers}, licensed exporters ${marker.licensed_exporters}, factories ${marker.factories}. Quantity ${marker.quantity_tons} tons.${demoNote}`),
          );
          circle.on('click', () => onSelectDistrict(marker.district));
        });
        if (markers.length > 0) {
          const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number]));
          instance.fitBounds(bounds.pad(0.15));
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    }
    void build();
    return () => {
      cancelled = true;
      if (map) map.remove();
    };
  }, [markers, tileUrl, attribution, bn, onSelectDistrict]);

  return (
    <div>
      {failed ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {bn
            ? 'মানচিত্র এখন লোড হচ্ছে না। নিচের জেলার তালিকা থেকে বেছে নিন।'
            : 'The map could not load right now. Choose from the district list below.'}
        </p>
      ) : (
        <div
          ref={hostRef}
          role="application"
          aria-label={bn ? 'জেলা অনুযায়ী উৎপাদক ও রপ্তানিকারকের মানচিত্র' : 'Map of producers and exporters by district'}
          className="h-80 w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700"
          style={{ zIndex: 0 }}
        />
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {markers.map((marker) => (
          <button
            key={marker.district}
            type="button"
            onClick={() => onSelectDistrict(marker.district)}
            className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#006A4E] hover:text-[#006A4E] dark:border-slate-700 dark:text-slate-300"
          >
            {marker.district}: {marker.total}
            {marker.demo > 0 ? (bn ? ` (ডেমো ${marker.demo})` : ` (demo ${marker.demo})`) : ''}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        {bn
          ? 'বিন্দুগুলো জেলার আনুমানিক কেন্দ্র, কারো ঠিকানা নয়। জেলায় চাপ দিলে সেই জেলার মানুষ দেখা যাবে।'
          : 'Markers are approximate district centres, not a business address. Select a district to filter discovery.'}
      </p>
    </div>
  );
};

export default DistrictMap;
