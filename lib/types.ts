export interface Company {
  siren: string;
  nom_complet: string;
  siege: {
    siret: string;
    libelle_commune: string;
    code_postal: string;
    departement: string;
    libelle_activite_principale: string;
    latitude: number | null;
    longitude: number | null;
  };
  activite_principale: string;
  libelle_activite_principale: string;
  tranche_effectif_salarie: string | null;
  libelle_tranche_effectif: string | null;
  nombre_etablissements_ouverts: number;
  date_creation: string | null;
}

export interface SearchFilters {
  nafCodes: string[];
  departement: string;
  trancheEffectif: string;
  page: number;
  perPage: number;
}

export interface ApiResponse {
  results: Company[];
  total_results: number;
  page: number;
  per_page: number;
  total_pages: number;
}
