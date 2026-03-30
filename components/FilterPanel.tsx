"use client";

import { NAF_CODES, TRANCHE_EFFECTIF } from "@/lib/naf-codes";
import { DEPARTMENTS } from "@/lib/departments";
import { SearchFilters } from "@/lib/types";

interface FilterPanelProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onSearch: () => void;
  loading: boolean;
}

export default function FilterPanel({
  filters,
  onFiltersChange,
  onSearch,
  loading,
}: FilterPanelProps) {
  const toggleNafCode = (code: string) => {
    const current = filters.nafCodes;
    const updated = current.includes(code)
      ? current.filter((c) => c !== code)
      : [...current, code];
    onFiltersChange({ ...filters, nafCodes: updated, page: 1 });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Filtres de recherche
      </h2>

      {/* NAF Codes */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Codes NAF (activité principale)
        </label>
        <div className="space-y-2">
          {Object.entries(NAF_CODES).map(([code, label]) => (
            <label key={code} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.nafCodes.includes(code)}
                onChange={() => toggleNafCode(code)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                <span className="font-mono text-blue-600 dark:text-blue-400">{code}</span>
                {" — "}
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Département */}
      <div className="mb-5">
        <label
          htmlFor="departement"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Département
        </label>
        <select
          id="departement"
          value={filters.departement}
          onChange={(e) =>
            onFiltersChange({ ...filters, departement: e.target.value, page: 1 })
          }
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Object.entries(DEPARTMENTS).map(([code, name]) => (
            <option key={code} value={code}>
              {code ? `${code} — ${name}` : name}
            </option>
          ))}
        </select>
      </div>

      {/* Tranche effectif */}
      <div className="mb-6">
        <label
          htmlFor="effectif"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Taille de l&apos;entreprise
        </label>
        <select
          id="effectif"
          value={filters.trancheEffectif}
          onChange={(e) =>
            onFiltersChange({ ...filters, trancheEffectif: e.target.value, page: 1 })
          }
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Object.entries(TRANCHE_EFFECTIF).map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={onSearch}
        disabled={loading || filters.nafCodes.length === 0}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2.5 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {loading ? "Recherche en cours…" : "Rechercher"}
      </button>

      {filters.nafCodes.length === 0 && (
        <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
          Sélectionnez au moins un code NAF.
        </p>
      )}
    </div>
  );
}
