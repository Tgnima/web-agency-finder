import { NextRequest, NextResponse } from "next/server";

const BASE_URL = "https://recherche-entreprises.api.gouv.fr/search";

export const revalidate = 3600;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const activitePrincipale = searchParams.get("activite_principale") || "";
  const departement = searchParams.get("departement") || "";
  const trancheEffectif = searchParams.get("tranche_effectif_salarie") || "";
  const page = searchParams.get("page") || "1";
  const perPage = searchParams.get("per_page") || "20";

  const params = new URLSearchParams();
  if (activitePrincipale) params.set("activite_principale", activitePrincipale);
  if (departement) params.set("departement", departement);
  if (trancheEffectif) params.set("tranche_effectif_salarie", trancheEffectif);
  params.set("page", page);
  params.set("per_page", perPage);
  params.set("etat_administratif", "A"); // only active companies

  try {
    const response = await fetch(`${BASE_URL}?${params.toString()}`, {
      next: { revalidate: 3600 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("API proxy error:", error);
    return NextResponse.json(
      { error: "Failed to fetch data from gouvernement API" },
      { status: 500 }
    );
  }
}
