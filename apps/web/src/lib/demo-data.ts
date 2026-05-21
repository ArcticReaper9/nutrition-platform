import type { FoodDetail, FoodSearchResult } from "@nutrition/shared";

export const DEMO_FOODS: FoodDetail[] = [
  {
    id: "demo-banana",
    slug: "bananas-raw-fdc-173944",
    canonicalName: "Bananas, raw",
    foodCategory: "Fruits and Fruit Juices",
    fdcId: 173944,
    fdcUrl: "https://fdc.nal.usda.gov/fdc-app.html#/food-details/173944/nutrients",
    fdcDataType: "sr_legacy_food",
    primarySource: "fdc",
    hasCompounds: true,
    hasAminoAcids: false,
    hasFattyAcids: false,
    compoundCoveragePct: 8,
    dataTypes: ["sr_legacy_food"],
    sourceRecords: [{ source: "fdc", externalId: "173944", dataType: "sr_legacy_food" }],
    nutrients: [
      { nutrientId: "n1", name: "Energy", amount: 89, unit: "kcal", category: "macronutrient", dailyValue: 2000, percentDv: 4 },
      { nutrientId: "n2", name: "Protein", amount: 1.09, unit: "g", category: "macronutrient", dailyValue: 50, percentDv: 2 },
      { nutrientId: "n3", name: "Total lipid (fat)", amount: 0.33, unit: "g", category: "macronutrient", dailyValue: 78, percentDv: 0 },
      { nutrientId: "n4", name: "Carbohydrate, by difference", amount: 22.84, unit: "g", category: "macronutrient", dailyValue: 275, percentDv: 8 },
      { nutrientId: "n5", name: "Fiber, total dietary", amount: 2.6, unit: "g", category: "macronutrient", dailyValue: 28, percentDv: 9 },
      { nutrientId: "n6", name: "Potassium, K", amount: 358, unit: "mg", category: "mineral", dailyValue: 4700, percentDv: 8 },
      { nutrientId: "n7", name: "Vitamin C, total ascorbic acid", amount: 8.7, unit: "mg", category: "vitamin", dailyValue: 90, percentDv: 10 },
    ],
    compounds: [{ id: "c1", name: "Quercetin", compoundClass: "flavonoid", kingdom: "Organic compounds", matchScore: 0.88 }],
    scores: [{ scoreType: "nutrient_density", value: 45, available: true, phase: 1 }],
    allergens: [],
  },
  {
    id: "demo-spinach",
    slug: "spinach-raw-fdc-168462",
    canonicalName: "Spinach, raw",
    foodCategory: "Vegetables and Vegetable Products",
    fdcId: 168462,
    fdcUrl: "https://fdc.nal.usda.gov/fdc-app.html#/food-details/168462/nutrients",
    fdcDataType: "sr_legacy_food",
    primarySource: "fdc",
    hasCompounds: true,
    hasAminoAcids: false,
    hasFattyAcids: false,
    compoundCoveragePct: 12,
    dataTypes: ["sr_legacy_food"],
    sourceRecords: [{ source: "fdc", externalId: "168462", dataType: "sr_legacy_food" }],
    nutrients: [
      { nutrientId: "n1", name: "Energy", amount: 23, unit: "kcal", category: "macronutrient", dailyValue: 2000, percentDv: 1 },
      { nutrientId: "n2", name: "Protein", amount: 2.86, unit: "g", category: "macronutrient", dailyValue: 50, percentDv: 6 },
      { nutrientId: "n3", name: "Total lipid (fat)", amount: 0.39, unit: "g", category: "macronutrient", dailyValue: 78, percentDv: 1 },
      { nutrientId: "n4", name: "Carbohydrate, by difference", amount: 3.63, unit: "g", category: "macronutrient", dailyValue: 275, percentDv: 1 },
      { nutrientId: "n6", name: "Potassium, K", amount: 558, unit: "mg", category: "mineral", dailyValue: 4700, percentDv: 12 },
      { nutrientId: "n8", name: "Iron, Fe", amount: 2.71, unit: "mg", category: "mineral", dailyValue: 18, percentDv: 15 },
      { nutrientId: "n7", name: "Vitamin C, total ascorbic acid", amount: 28.1, unit: "mg", category: "vitamin", dailyValue: 90, percentDv: 31 },
      { nutrientId: "n9", name: "Vitamin K (phylloquinone)", amount: 482.9, unit: "µg", category: "vitamin", dailyValue: 120, percentDv: 402 },
    ],
    compounds: [{ id: "c2", name: "Chlorophyll a", compoundClass: "pigment", kingdom: "Organic compounds", matchScore: 0.92, concentrationMin: 0.85, concentrationUnit: "mg/100g" }],
    scores: [{ scoreType: "nutrient_density", value: 89, available: true, phase: 1 }],
    allergens: [],
  },
  {
    id: "demo-chicken",
    slug: "chicken-breast-raw-fdc-174832",
    canonicalName: "Chicken, broilers or fryers, breast, meat only, raw",
    foodCategory: "Poultry Products",
    fdcId: 174832,
    fdcUrl: "https://fdc.nal.usda.gov/fdc-app.html#/food-details/174832/nutrients",
    fdcDataType: "sr_legacy_food",
    primarySource: "fdc",
    hasCompounds: false,
    hasAminoAcids: true,
    hasFattyAcids: false,
    dataTypes: ["sr_legacy_food"],
    sourceRecords: [{ source: "fdc", externalId: "174832", dataType: "sr_legacy_food" }],
    nutrients: [
      { nutrientId: "n1", name: "Energy", amount: 120, unit: "kcal", category: "macronutrient", dailyValue: 2000, percentDv: 6 },
      { nutrientId: "n2", name: "Protein", amount: 22.5, unit: "g", category: "macronutrient", dailyValue: 50, percentDv: 45 },
      { nutrientId: "n3", name: "Total lipid (fat)", amount: 2.62, unit: "g", category: "macronutrient", dailyValue: 78, percentDv: 3 },
      { nutrientId: "n10", name: "Leucine", amount: 2.135, unit: "g", category: "amino_acid" },
      { nutrientId: "n11", name: "Lysine", amount: 2.413, unit: "g", category: "amino_acid" },
    ],
    compounds: [],
    scores: [{ scoreType: "nutrient_density", value: 55, available: true, phase: 1 }],
    allergens: [],
  },
  {
    id: "demo-salmon",
    slug: "salmon-atlantic-raw-fdc-168874",
    canonicalName: "Salmon, Atlantic, farmed, raw",
    foodCategory: "Finfish and Shellfish Products",
    fdcId: 168874,
    fdcUrl: "https://fdc.nal.usda.gov/fdc-app.html#/food-details/168874/nutrients",
    fdcDataType: "sr_legacy_food",
    primarySource: "fdc",
    hasCompounds: false,
    hasAminoAcids: false,
    hasFattyAcids: true,
    dataTypes: ["sr_legacy_food"],
    sourceRecords: [{ source: "fdc", externalId: "168874", dataType: "sr_legacy_food" }],
    nutrients: [
      { nutrientId: "n1", name: "Energy", amount: 208, unit: "kcal", category: "macronutrient", dailyValue: 2000, percentDv: 10 },
      { nutrientId: "n2", name: "Protein", amount: 20.4, unit: "g", category: "macronutrient", dailyValue: 50, percentDv: 41 },
      { nutrientId: "n3", name: "Total lipid (fat)", amount: 13.4, unit: "g", category: "macronutrient", dailyValue: 78, percentDv: 17 },
      { nutrientId: "n12", name: "Fatty acids, total saturated", amount: 3.05, unit: "g", category: "fatty_acid", subcategory: "saturated" },
      { nutrientId: "n13", name: "Fatty acids, total polyunsaturated", amount: 3.86, unit: "g", category: "fatty_acid", subcategory: "polyunsaturated" },
      { nutrientId: "n14", name: "Vitamin B-12", amount: 3.23, unit: "µg", category: "vitamin", dailyValue: 2.4, percentDv: 135 },
    ],
    compounds: [],
    scores: [{ scoreType: "nutrient_density", value: 72, available: true, phase: 1 }],
    allergens: [],
  },
  {
    id: "demo-apple",
    slug: "apple-raw-with-skin-fdc-321358",
    canonicalName: "Apple, raw, with skin",
    foodCategory: "Fruits and Fruit Juices",
    fdcId: 321358,
    fdcUrl: "https://fdc.nal.usda.gov/fdc-app.html#/food-details/321358/nutrients",
    fdcDataType: "foundation_food",
    primarySource: "fdc",
    hasCompounds: true,
    hasAminoAcids: false,
    hasFattyAcids: false,
    compoundCoveragePct: 5,
    dataTypes: ["foundation_food"],
    sourceRecords: [{ source: "fdc", externalId: "321358", dataType: "foundation_food" }],
    nutrients: [
      { nutrientId: "n1", name: "Energy", amount: 52, unit: "kcal", category: "macronutrient", dailyValue: 2000, percentDv: 3 },
      { nutrientId: "n4", name: "Carbohydrate, by difference", amount: 13.81, unit: "g", category: "macronutrient", dailyValue: 275, percentDv: 5 },
      { nutrientId: "n5", name: "Fiber, total dietary", amount: 2.4, unit: "g", category: "macronutrient", dailyValue: 28, percentDv: 9 },
      { nutrientId: "n7", name: "Vitamin C, total ascorbic acid", amount: 4.6, unit: "mg", category: "vitamin", dailyValue: 90, percentDv: 5 },
    ],
    compounds: [{ id: "c1", name: "Quercetin", compoundClass: "flavonoid", matchScore: 0.78 }],
    scores: [{ scoreType: "nutrient_density", value: 40, available: true, phase: 1 }],
    allergens: [],
  },
];

export function isDemoMode(): boolean {
  return process.env.USE_DEMO_DATA === "true" || process.env.DEMO_MODE === "true";
}

export function demoSearch(q?: string): FoodSearchResult[] {
  const list = DEMO_FOODS.map(({ nutrients: _, compounds: __, scores: ___, allergens: ____, ...f }) => f);
  if (!q?.trim()) return list;
  const lower = q.toLowerCase();
  return list.filter(
    (f) =>
      f.canonicalName.toLowerCase().includes(lower) ||
      f.foodCategory?.toLowerCase().includes(lower)
  );
}

export function demoFoodBySlug(slug: string): FoodDetail | null {
  return DEMO_FOODS.find((f) => f.slug === slug) ?? null;
}

export function demoFoodsByIds(ids: string[]): FoodDetail[] {
  return DEMO_FOODS.filter((f) => ids.includes(f.id));
}
