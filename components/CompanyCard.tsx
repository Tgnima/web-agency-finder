import { Company } from "@/lib/types";
import { NAF_CODES } from "@/lib/naf-codes";

interface CompanyCardProps {
  company: Company;
}

const TRANCHE_LABELS: Record<string, string> = {
  "01": "1–2",
  "02": "3–5",
  "03": "6–9",
  "11": "10–19",
  "12": "20–49",
  "21": "50–99",
  "22": "100–199",
};

export default function CompanyCard({ company }: CompanyCardProps) {
  const nafLabel =
    NAF_CODES[company.activite_principale] ||
    company.libelle_activite_principale ||
    company.activite_principale;

  const effectifLabel = company.tranche_effectif_salarie
    ? TRANCHE_LABELS[company.tranche_effectif_salarie]
      ? `${TRANCHE_LABELS[company.tranche_effectif_salarie]} salariés`
      : company.tranche_effectif_salarie
    : null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all">
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight line-clamp-2">
          {company.nom_complet}
        </h3>
        <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
          {company.activite_principale}
        </span>
      </div>

      <div className="space-y-1.5 text-sm text-gray-600 dark:text-gray-400">
        <div className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>{company.siege.libelle_commune} ({company.siege.code_postal})</span>
        </div>

        <div className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span className="truncate">{nafLabel}</span>
        </div>

        {effectifLabel && (
          <div className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{effectifLabel}</span>
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
        <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
          SIREN: {company.siren}
        </span>
        <a
          href={`https://annuaire-entreprises.data.gouv.fr/entreprise/${company.siren}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
        >
          Voir fiche →
        </a>
      </div>
    </div>
  );
}
