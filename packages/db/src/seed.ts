import { eq } from "drizzle-orm";
import { db } from "./index";
import {
  foods,
  nutrients,
  nutrientObservations,
  compounds,
  foodCompoundLinks,
  citations,
  observationCitations,
  derivedScores,
} from "./schema";
import { NUTRIENT_REGISTRY, slugify, fdcUrl } from "@nutrition/shared";

const SAMPLE_FOODS = [
  {
    fdcId: 173944,
    name: "Bananas, raw",
    category: "Fruits and Fruit Juices",
    dataType: "sr_legacy_food" as const,
    nutrients: {
      1008: 89, 1003: 1.09, 1004: 0.33, 1005: 22.84, 1079: 2.6, 2000: 12.23,
      1093: 1, 1092: 358, 1087: 5, 1089: 0.26, 1162: 8.7,
    },
  },
  {
    fdcId: 168462,
    name: "Spinach, raw",
    category: "Vegetables and Vegetable Products",
    dataType: "sr_legacy_food" as const,
    nutrients: {
      1008: 23, 1003: 2.86, 1004: 0.39, 1005: 3.63, 1079: 2.2,
      1093: 79, 1092: 558, 1087: 99, 1089: 2.71, 1106: 469, 1162: 28.1, 1185: 482.9,
    },
  },
  {
    fdcId: 174832,
    name: "Chicken, broilers or fryers, breast, meat only, raw",
    category: "Poultry Products",
    dataType: "sr_legacy_food" as const,
    nutrients: {
      1008: 120, 1003: 22.5, 1004: 2.62, 1005: 0, 1253: 63,
      1093: 77, 1092: 334, 1089: 0.37, 1212: 1.409, 1213: 2.135, 1214: 2.413,
    },
    hasAminoAcids: true,
  },
  {
    fdcId: 168874,
    name: "Salmon, Atlantic, farmed, raw",
    category: "Finfish and Shellfish Products",
    dataType: "sr_legacy_food" as const,
    nutrients: {
      1008: 208, 1003: 20.4, 1004: 13.4, 1005: 0, 1258: 3.05, 1292: 4.93, 1293: 3.86,
      1253: 59, 1093: 59, 1092: 363, 1178: 3.23,
    },
    hasFattyAcids: true,
  },
  {
    fdcId: 321358,
    name: "Apple, raw, with skin",
    category: "Fruits and Fruit Juices",
    dataType: "foundation_food" as const,
    nutrients: {
      1008: 52, 1003: 0.26, 1004: 0.17, 1005: 13.81, 1079: 2.4, 2000: 10.39,
      1093: 1, 1092: 107, 1162: 4.6,
    },
  },
];

const SAMPLE_COMPOUNDS = [
  { foodbId: 1, name: "Quercetin", compoundClass: "flavonoid", kingdom: "Organic compounds" },
  { foodbId: 2, name: "Beta-carotene", compoundClass: "carotenoid", kingdom: "Organic compounds" },
  { foodbId: 3, name: "Lutein", compoundClass: "carotenoid", kingdom: "Organic compounds" },
  { foodbId: 4, name: "Chlorophyll a", compoundClass: "pigment", kingdom: "Organic compounds" },
  { foodbId: 5, name: "Oleic acid", compoundClass: "fatty acid", kingdom: "Lipids" },
];

async function seed() {
  console.log("Seeding nutrients registry...");
  const nutrientRows = await db
    .insert(nutrients)
    .values(
      NUTRIENT_REGISTRY.map((n) => ({
        usdaNutrientId: n.usdaNutrientId,
        nutrientNumber: n.nutrientNumber,
        name: n.name,
        unit: n.unit,
        category: n.category,
        subcategory: n.subcategory,
        dailyValue: n.dailyValue,
        rank: n.rank,
      }))
    )
    .onConflictDoNothing()
    .returning();

  const allNutrients = nutrientRows.length
    ? nutrientRows
    : await db.select().from(nutrients);
  const nutrientByUsda = new Map(
    allNutrients.map((n) => [n.usdaNutrientId, n])
  );

  const usdaCitation = await db
    .insert(citations)
    .values({
      title: "USDA FoodData Central",
      sourceType: "database",
      url: "https://fdc.nal.usda.gov/",
      year: 2024,
    })
    .returning();

  console.log("Seeding sample foods...");
  for (const sample of SAMPLE_FOODS) {
    const slug = `${slugify(sample.name)}-fdc-${sample.fdcId}`;
    const [food] = await db
      .insert(foods)
      .values({
        slug,
        canonicalName: sample.name,
        foodCategory: sample.category,
        primarySource: "fdc",
        fdcId: sample.fdcId,
        fdcUrl: fdcUrl(sample.fdcId),
        fdcDataType: sample.dataType,
        dataTypes: [sample.dataType],
        hasAminoAcids: "hasAminoAcids" in sample ? sample.hasAminoAcids : false,
        hasFattyAcids: "hasFattyAcids" in sample ? sample.hasFattyAcids : false,
        sourceRecords: [
          {
            source: "fdc",
            externalId: String(sample.fdcId),
            dataType: sample.dataType,
            version: "2024",
          },
        ],
      })
      .onConflictDoNothing()
      .returning();

    if (!food) continue;

    for (const [usdaId, amount] of Object.entries(sample.nutrients)) {
      const nutrient = nutrientByUsda.get(Number(usdaId));
      if (!nutrient) continue;
      const [obs] = await db
        .insert(nutrientObservations)
        .values({
          foodId: food.id,
          nutrientId: nutrient.id,
          amount,
          unit: nutrient.unit,
          perAmount: 100,
          perUnit: "g",
          confidence: sample.dataType === "foundation_food" ? "analytical" : "calculated",
          method: sample.dataType === "foundation_food" ? "analytical" : "calculated from samples",
        })
        .onConflictDoNothing()
        .returning();
      if (obs && usdaCitation[0]) {
        await db.insert(observationCitations).values({
          observationId: obs.id,
          citationId: usdaCitation[0].id,
        }).onConflictDoNothing();
      }
    }

    await db.insert(derivedScores).values({
      foodId: food.id,
      scoreType: "nutrient_density",
      value: sample.name.includes("Spinach") ? 89 : 45,
      methodVersion: "v1-demo",
      available: true,
      phase: 1,
    }).onConflictDoNothing();
  }

  console.log("Seeding compounds...");
  const compoundRows = await db.insert(compounds).values(SAMPLE_COMPOUNDS).onConflictDoNothing().returning();
  const allCompounds = compoundRows.length ? compoundRows : await db.select().from(compounds);
  const [spinach] = await db
    .select()
    .from(foods)
    .where(eq(foods.slug, "spinach-raw-fdc-168462"))
    .limit(1);
  const [banana] = await db
    .select()
    .from(foods)
    .where(eq(foods.slug, "bananas-raw-fdc-173944"))
    .limit(1);

  if (spinach && allCompounds[3]) {
    await db.insert(foodCompoundLinks).values({
      foodId: spinach.id,
      compoundId: allCompounds[3].id,
      source: "foodb",
      matchScore: 0.92,
      concentrationMin: 0.85,
      concentrationUnit: "mg/100g",
    }).onConflictDoNothing();
    await db
      .update(foods)
      .set({ hasCompounds: true, compoundCoveragePct: 12 })
      .where(eq(foods.id, spinach.id));
  }
  if (banana && allCompounds[0]) {
    await db.insert(foodCompoundLinks).values({
      foodId: banana.id,
      compoundId: allCompounds[0].id,
      source: "foodb",
      matchScore: 0.88,
    }).onConflictDoNothing();
    await db
      .update(foods)
      .set({ hasCompounds: true, compoundCoveragePct: 8 })
      .where(eq(foods.id, banana.id));
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
