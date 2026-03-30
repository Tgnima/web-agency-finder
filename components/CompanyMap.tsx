"use client";

import { useEffect, useRef } from "react";
import { Company } from "@/lib/types";

interface CompanyMapProps {
  companies: Company[];
}

export default function CompanyMap({ companies }: CompanyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);

  const companiesWithCoords = companies.filter(
    (c) => c.siege.latitude != null && c.siege.longitude != null
  );

  useEffect(() => {
    if (!mapRef.current) return;

    let map: import("leaflet").Map;

    const initMap = async () => {
      const L = (await import("leaflet")).default;

      // Fix default icon URLs for webpack/Next.js
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }

      map = L.map(mapRef.current!).setView([46.603354, 1.888334], 6);
      mapInstanceRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(map);

      companiesWithCoords.forEach((company) => {
        const { latitude, longitude } = company.siege;
        if (latitude == null || longitude == null) return;

        L.marker([latitude, longitude])
          .addTo(map)
          .bindPopup(
            `<div class="text-sm">
              <strong>${company.nom_complet}</strong><br/>
              ${company.siege.libelle_commune} (${company.siege.code_postal})<br/>
              <span class="text-gray-500">NAF: ${company.activite_principale}</span><br/>
              <a href="https://annuaire-entreprises.data.gouv.fr/entreprise/${company.siren}"
                 target="_blank" rel="noopener noreferrer"
                 class="text-blue-600 hover:underline">Voir fiche →</a>
            </div>`
          );
      });
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companies]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h3 className="font-medium text-gray-900 dark:text-white text-sm">
          Carte des entreprises
        </h3>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {companiesWithCoords.length} avec coordonnées
        </span>
      </div>
      {companiesWithCoords.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
          Aucun résultat géolocalisé à afficher.
        </div>
      ) : (
        <div ref={mapRef} className="h-96 w-full" />
      )}
    </div>
  );
}
