"use client";

import { Company } from "@/lib/types";
import { unparse } from "papaparse";

interface ExportButtonProps {
  companies: Company[];
  disabled?: boolean;
}

export default function ExportButton({ companies, disabled }: ExportButtonProps) {
  const handleExport = () => {
    if (companies.length === 0) return;

    const rows = companies.map((c) => ({
      SIREN: c.siren,
      Nom: c.nom_complet,
      Ville: c.siege.libelle_commune,
      "Code postal": c.siege.code_postal,
      Département: c.siege.departement,
      "Code NAF": c.activite_principale,
      "Activité principale": c.libelle_activite_principale,
      "Tranche effectif": c.tranche_effectif_salarie || "",
      "Nb établissements ouverts": c.nombre_etablissements_ouverts,
      Latitude: c.siege.latitude ?? "",
      Longitude: c.siege.longitude ?? "",
      "Fiche annuaire": `https://annuaire-entreprises.data.gouv.fr/entreprise/${c.siren}`,
    }));

    const csv = unparse(rows, { delimiter: ";", header: true });
    const bom = "\uFEFF"; // UTF-8 BOM for Excel compatibility
    const blob = new Blob([bom + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `agences-web-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      disabled={disabled || companies.length === 0}
      className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
        />
      </svg>
      Exporter CSV ({companies.length})
    </button>
  );
}
