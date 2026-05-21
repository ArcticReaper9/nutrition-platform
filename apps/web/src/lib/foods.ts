import { eq, sql, and } from "drizzle-orm";
import { db } from "@nutrition/db";
import {
  foods,
  nutrients,
  nutrientObservations,
  compounds,
  foodCompoundLinks,
  derivedScores,
  allergenTags,
  citations,
  observationCitations,
} from "@nutrition/db";
import type { FoodDetail, FoodSearchResult, NutrientRow } from "@nutrition/shared";
import { percentDv } from "./utils";
import {
  isDemoMode,
  demoFoodBySlug,
  demoFoodsByIds,
  demoSearch,
} from "./demo-data";

export async function getFoodBySlug(slug: string): Promise<FoodDetail | null> {
  if (isDemoMode()) return demoFoodBySlug(slug);
  try {
    return await getFoodBySlugDb(slug);
  } catch {
    return demoFoodBySlug(slug);
  }
}

async function getFoodBySlugDb(slug: string): Promise<FoodDetail | null> {
  const [food] = await db.select().from(foods).where(eq(foods.slug, slug)).limit(1);
  if (!food) return null;

  const obs = await db
    .select({
      nutrientId: nutrients.id,
      name: nutrients.name,
      amount: nutrientObservations.amount,
      unit: nutrientObservations.unit,
      category: nutrients.category,
      subcategory: nutrients.subcategory,
      dailyValue: nutrients.dailyValue,
      minAmount: nutrientObservations.minAmount,
      maxAmount: nutrientObservations.maxAmount,
      confidence: nutrientObservations.confidence,
      method: nutrientObservations.method,
      rank: nutrients.rank,
    })
    .from(nutrientObservations)
    .innerJoin(nutrients, eq(nutrients.id, nutrientObservations.nutrientId))
    .where(eq(nutrientObservations.foodId, food.id))
    .orderBy(nutrients.rank);

  const nutrientRows: NutrientRow[] = obs.map((o) => ({
    nutrientId: o.nutrientId,
    name: o.name,
    amount: o.amount,
    unit: o.unit,
    category: o.category,
    subcategory: o.subcategory,
    dailyValue: o.dailyValue,
    percentDv: percentDv(o.amount, o.dailyValue),
    minAmount: o.minAmount,
    maxAmount: o.maxAmount,
    confidence: o.confidence,
    method: o.method,
  }));

  const compoundRows = await db
    .select({
      id: compounds.id,
      name: compounds.name,
      commonName: compounds.commonName,
      compoundClass: compounds.compoundClass,
      kingdom: compounds.kingdom,
      concentrationMin: foodCompoundLinks.concentrationMin,
      concentrationMax: foodCompoundLinks.concentrationMax,
      concentrationUnit: foodCompoundLinks.concentrationUnit,
      matchScore: foodCompoundLinks.matchScore,
    })
    .from(foodCompoundLinks)
    .innerJoin(compounds, eq(compounds.id, foodCompoundLinks.compoundId))
    .where(eq(foodCompoundLinks.foodId, food.id));

  const scores = await db
    .select()
    .from(derivedScores)
    .where(eq(derivedScores.foodId, food.id));

  const allergens = await db
    .select()
    .from(allergenTags)
    .where(eq(allergenTags.foodId, food.id));

  return {
    id: food.id,
    slug: food.slug,
    canonicalName: food.canonicalName,
    description: food.description,
    foodCategory: food.foodCategory,
    brandOwner: food.brandOwner,
    fdcId: food.fdcId,
    fdcUrl: food.fdcUrl,
    fdcDataType: food.fdcDataType,
    primarySource: food.primarySource,
    hasCompounds: food.hasCompounds ?? false,
    hasAminoAcids: food.hasAminoAcids ?? false,
    hasFattyAcids: food.hasFattyAcids ?? false,
    compoundCoveragePct: food.compoundCoveragePct,
    dataTypes: (food.dataTypes as string[]) ?? [],
    sourceRecords: (food.sourceRecords as FoodDetail["sourceRecords"]) ?? [],
    nutrients: nutrientRows,
    compounds: compoundRows,
    scores: scores.map((s) => ({
      scoreType: s.scoreType,
      value: s.value,
      valueText: s.valueText,
      available: s.available ?? true,
      phase: s.phase ?? 1,
    })),
    allergens: allergens.map((a) => ({
      allergen: a.allergen,
      confidence: a.confidence,
    })),
  };
}

export async function getFoodsByIds(ids: string[]): Promise<FoodDetail[]> {
  if (isDemoMode()) return demoFoodsByIds(ids);
  try {
    return await getFoodsByIdsDb(ids);
  } catch {
    return demoFoodsByIds(ids);
  }
}

async function getFoodsByIdsDb(ids: string[]): Promise<FoodDetail[]> {
  const results: FoodDetail[] = [];
  for (const id of ids) {
    const [food] = await db.select().from(foods).where(eq(foods.id, id)).limit(1);
    if (food) {
      const detail = await getFoodBySlug(food.slug);
      if (detail) results.push(detail);
    }
  }
  return results;
}

export async function searchFoodsDb(params: {
  q?: string;
  category?: string;
  dataType?: string;
  minPotassium?: number;
  limit?: number;
}): Promise<FoodSearchResult[]> {
  if (isDemoMode()) {
    let hits = demoSearch(params.q);
    if (params.category)
      hits = hits.filter((h) => h.foodCategory === params.category);
    if (params.dataType)
      hits = hits.filter((h) => h.fdcDataType === params.dataType);
    return hits.slice(0, params.limit ?? 50);
  }
  try {
    return await searchFoodsDbQuery(params);
  } catch {
    return demoSearch(params.q).slice(0, params.limit ?? 50);
  }
}

async function searchFoodsDbQuery(params: {
  q?: string;
  category?: string;
  dataType?: string;
  minPotassium?: number;
  limit?: number;
}): Promise<FoodSearchResult[]> {
  const conditions = [];
  if (params.q) {
    conditions.push(
      sql`${foods.canonicalName} ILIKE ${"%" + params.q + "%"}`
    );
  }
  if (params.category) {
    conditions.push(eq(foods.foodCategory, params.category));
  }
  if (params.dataType) {
    conditions.push(eq(foods.fdcDataType, params.dataType as "sr_legacy_food"));
  }

  let query = db
    .select({
      id: foods.id,
      slug: foods.slug,
      canonicalName: foods.canonicalName,
      foodCategory: foods.foodCategory,
      brandOwner: foods.brandOwner,
      fdcId: foods.fdcId,
      fdcDataType: foods.fdcDataType,
      primarySource: foods.primarySource,
      hasCompounds: foods.hasCompounds,
      dataTypes: foods.dataTypes,
    })
    .from(foods)
    .limit(params.limit ?? 50);

  if (conditions.length) {
    query = query.where(and(...conditions)) as typeof query;
  }

  const rows = await query;
  return rows.map((r) => ({
    ...r,
    hasCompounds: r.hasCompounds ?? false,
    dataTypes: (r.dataTypes as string[]) ?? [],
    primarySource: r.primarySource,
  }));
}

export async function getObservationCitations(foodId: string) {
  return db
    .select({
      nutrientName: nutrients.name,
      citationTitle: citations.title,
      citationUrl: citations.url,
      doi: citations.doi,
      pubmedId: citations.pubmedId,
    })
    .from(observationCitations)
    .innerJoin(
      nutrientObservations,
      eq(nutrientObservations.id, observationCitations.observationId)
    )
    .innerJoin(nutrients, eq(nutrients.id, nutrientObservations.nutrientId))
    .innerJoin(citations, eq(citations.id, observationCitations.citationId))
    .where(eq(nutrientObservations.foodId, foodId));
}

export async function exportFoodRaw(slug: string) {
  const food = await getFoodBySlug(slug);
  if (!food) return null;
  const cites = await getObservationCitations(food.id);
  return { food, citations: cites };
}
