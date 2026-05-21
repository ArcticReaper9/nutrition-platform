import { MeiliSearch } from "meilisearch";
import type { FoodSearchResult } from "@nutrition/shared";
import { searchFoodsDb } from "./foods";
import { isDemoMode, demoSearch } from "./demo-data";

const MEILI_HOST = process.env.MEILISEARCH_HOST ?? "http://localhost:7700";
const MEILI_KEY = process.env.MEILISEARCH_API_KEY ?? "";

let client: MeiliSearch | null = null;

function getClient() {
  if (!client) client = new MeiliSearch({ host: MEILI_HOST, apiKey: MEILI_KEY || undefined });
  return client;
}

export interface SearchParams {
  q?: string;
  category?: string;
  dataType?: string;
  hasCompounds?: boolean;
  hasAminoAcids?: boolean;
  minPotassium?: number;
  limit?: number;
  offset?: number;
}

export async function searchFoods(params: SearchParams): Promise<{
  hits: FoodSearchResult[];
  total: number;
  source: "meilisearch" | "postgres" | "demo";
}> {
  const limit = params.limit ?? 25;
  if (isDemoMode()) {
    let hits = demoSearch(params.q);
    if (params.hasCompounds) hits = hits.filter((h) => h.hasCompounds);
    if (params.hasAminoAcids) hits = hits.filter((h) => h.hasAminoAcids);
    return { hits: hits.slice(0, limit), total: hits.length, source: "demo" };
  }
  try {
    const index = getClient().index("foods");
    const filter: string[] = [];
    if (params.category) filter.push(`foodCategory = "${params.category}"`);
    if (params.dataType) filter.push(`fdcDataType = "${params.dataType}"`);
    if (params.hasCompounds) filter.push("hasCompounds = true");
    if (params.hasAminoAcids) filter.push("hasAminoAcids = true");
    if (params.minPotassium) filter.push(`potassium >= ${params.minPotassium}`);

    const result = await index.search(params.q ?? "", {
      limit,
      offset: params.offset ?? 0,
      filter: filter.length ? filter.join(" AND ") : undefined,
      sort: params.q ? undefined : ["canonicalName:asc"],
    });

    if (result.hits.length > 0) {
      return {
        hits: result.hits.map((h) => ({
          id: h.id as string,
          slug: h.slug as string,
          canonicalName: h.canonicalName as string,
          foodCategory: h.foodCategory as string | null,
          brandOwner: h.brandOwner as string | null,
          fdcId: h.fdcId as number | null,
          fdcDataType: h.fdcDataType as string | null,
          primarySource: (h.primarySource as string) ?? "fdc",
          hasCompounds: Boolean(h.hasCompounds),
          dataTypes: (h.dataTypes as string[]) ?? [],
        })),
        total: result.estimatedTotalHits ?? result.hits.length,
        source: "meilisearch",
      };
    }
  } catch {
    // fallback to postgres
  }

  const hits = await searchFoodsDb({
    q: params.q,
    category: params.category,
    dataType: params.dataType,
    limit,
  });
  return { hits, total: hits.length, source: "postgres" };
}
