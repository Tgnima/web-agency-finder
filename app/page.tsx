"use client";

import { useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import FilterPanel from "@/components/FilterPanel";
import CompanyList from "@/components/CompanyList";
import ExportButton from "@/components/ExportButton";
import { SearchFilters, ApiResponse } from "@/lib/types";
import { DEFAULT_NAF_CODES } from "@/lib/naf-codes";

const CompanyMap = dynamic(() => import("@/components/CompanyMap"), {
  ssr: false,
  loading: () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 h-64 flex items-center justify-center text-gray-400 text-sm">
      Chargement de la carte…
    </div>
  ),
});

const DEFAULT_FILTERS: SearchFilters = {
  nafCodes: DEFAULT_NAF_CODES,
  departement: "",
  trancheEffectif: "",
  page: 1,
  perPage: 20,
};

export default function Home() {
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const fetchCompanies = useCallback(async (searchFilters: SearchFilters) => {
    if (searchFilters.nafCodes.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      // Call once per NAF code and merge results (API supports one code at a time)
      const perCodeLimit = Math.ceil(searchFilters.perPage / searchFilters.nafCodes.length);
      const requests = searchFilters.nafCodes.map((code) => {
        const params = new URLSearchParams();
        params.set("activite_principale", code);
        if (searchFilters.departement) params.set("departement", searchFilters.departement);
        if (searchFilters.trancheEffectif)
          params.set("tranche_effectif_salarie", searchFilters.trancheEffectif);
        params.set("page", searchFilters.page.toString());
        params.set("per_page", perCodeLimit.toString());
        return fetch(`/api/companies?${params.toString()}`);
      });

      const responses = await Promise.all(requests);
      const jsons: ApiResponse[] = await Promise.all(responses.map((r) => r.json()));

      // Merge results
      const totalResults = jsons.reduce((sum, j) => sum + (j.total_results || 0), 0);
      const merged: ApiResponse = {
        results: jsons.flatMap((j) => j.results || []),
        total_results: totalResults,
        page: searchFilters.page,
        per_page: searchFilters.perPage,
        total_pages: Math.ceil(totalResults / searchFilters.perPage),
      };

      setData(merged);
      setHasSearched(true);
    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de la recherche. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = useCallback(() => {
    const resetFilters = { ...filters, page: 1 };
    setFilters(resetFilters);
    fetchCompanies(resetFilters);
  }, [filters, fetchCompanies]);

  const handlePageChange = useCallback(
    (page: number) => {
      const updated = { ...filters, page };
      setFilters(updated);
      fetchCompanies(updated);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [filters, fetchCompanies]
  );

  // Load Leaflet CSS on client only when map is toggled on
  useEffect(() => {
    if (!showMap) return;
    if (document.querySelector('link[href*="leaflet.css"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
  }, [showMap]);

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              🔍 Web Agency Finder
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Trouvez des agences web françaises via data.gouv.fr
            </p>
          </div>
          {hasSearched && data && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowMap((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                {showMap ? "Masquer carte" : "Voir carte"}
              </button>
              <ExportButton companies={data.results} disabled={loading} />
            </div>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar filters */}
          <aside className="w-full lg:w-72 shrink-0">
            <FilterPanel
              filters={filters}
              onFiltersChange={setFilters}
              onSearch={handleSearch}
              loading={loading}
            />
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-5">
            {showMap && data && data.results.length > 0 && (
              <CompanyMap companies={data.results} />
            )}
            <CompanyList
              data={hasSearched ? data : null}
              loading={loading}
              error={error}
              currentPage={filters.page}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
