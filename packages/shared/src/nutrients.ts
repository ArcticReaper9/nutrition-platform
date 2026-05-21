export type NutrientCategory =
  | "macronutrient"
  | "vitamin"
  | "mineral"
  | "amino_acid"
  | "fatty_acid"
  | "other";

export interface NutrientDef {
  usdaNutrientId: number;
  nutrientNumber: string;
  name: string;
  unit: string;
  category: NutrientCategory;
  subcategory?: string;
  dailyValue?: number;
  rank: number;
}

export const NUTRIENT_REGISTRY: NutrientDef[] = [
  { usdaNutrientId: 1008, nutrientNumber: "208", name: "Energy", unit: "kcal", category: "macronutrient", dailyValue: 2000, rank: 1 },
  { usdaNutrientId: 1003, nutrientNumber: "203", name: "Protein", unit: "g", category: "macronutrient", dailyValue: 50, rank: 2 },
  { usdaNutrientId: 1004, nutrientNumber: "204", name: "Total lipid (fat)", unit: "g", category: "macronutrient", dailyValue: 78, rank: 3 },
  { usdaNutrientId: 1005, nutrientNumber: "205", name: "Carbohydrate, by difference", unit: "g", category: "macronutrient", dailyValue: 275, rank: 4 },
  { usdaNutrientId: 1079, nutrientNumber: "291", name: "Fiber, total dietary", unit: "g", category: "macronutrient", dailyValue: 28, rank: 5 },
  { usdaNutrientId: 2000, nutrientNumber: "269", name: "Total Sugars", unit: "g", category: "macronutrient", dailyValue: 50, rank: 6 },
  { usdaNutrientId: 1258, nutrientNumber: "606", name: "Fatty acids, total saturated", unit: "g", category: "fatty_acid", subcategory: "saturated", dailyValue: 20, rank: 10 },
  { usdaNutrientId: 1292, nutrientNumber: "645", name: "Fatty acids, total monounsaturated", unit: "g", category: "fatty_acid", subcategory: "monounsaturated", rank: 11 },
  { usdaNutrientId: 1293, nutrientNumber: "646", name: "Fatty acids, total polyunsaturated", unit: "g", category: "fatty_acid", subcategory: "polyunsaturated", rank: 12 },
  { usdaNutrientId: 1253, nutrientNumber: "601", name: "Cholesterol", unit: "mg", category: "other", dailyValue: 300, rank: 15 },
  { usdaNutrientId: 1093, nutrientNumber: "307", name: "Sodium, Na", unit: "mg", category: "mineral", dailyValue: 2300, rank: 20 },
  { usdaNutrientId: 1092, nutrientNumber: "306", name: "Potassium, K", unit: "mg", category: "mineral", dailyValue: 4700, rank: 21 },
  { usdaNutrientId: 1087, nutrientNumber: "301", name: "Calcium, Ca", unit: "mg", category: "mineral", dailyValue: 1300, rank: 22 },
  { usdaNutrientId: 1089, nutrientNumber: "303", name: "Iron, Fe", unit: "mg", category: "mineral", dailyValue: 18, rank: 23 },
  { usdaNutrientId: 1091, nutrientNumber: "305", name: "Phosphorus, P", unit: "mg", category: "mineral", dailyValue: 1250, rank: 24 },
  { usdaNutrientId: 1090, nutrientNumber: "304", name: "Magnesium, Mg", unit: "mg", category: "mineral", dailyValue: 420, rank: 25 },
  { usdaNutrientId: 1095, nutrientNumber: "309", name: "Zinc, Zn", unit: "mg", category: "mineral", dailyValue: 11, rank: 26 },
  { usdaNutrientId: 1106, nutrientNumber: "320", name: "Vitamin A, RAE", unit: "µg", category: "vitamin", dailyValue: 900, rank: 30 },
  { usdaNutrientId: 1162, nutrientNumber: "401", name: "Vitamin C, total ascorbic acid", unit: "mg", category: "vitamin", dailyValue: 90, rank: 31 },
  { usdaNutrientId: 1114, nutrientNumber: "328", name: "Vitamin D (D2 + D3)", unit: "µg", category: "vitamin", dailyValue: 20, rank: 32 },
  { usdaNutrientId: 1109, nutrientNumber: "323", name: "Vitamin E (alpha-tocopherol)", unit: "mg", category: "vitamin", dailyValue: 15, rank: 33 },
  { usdaNutrientId: 1185, nutrientNumber: "430", name: "Vitamin K (phylloquinone)", unit: "µg", category: "vitamin", dailyValue: 120, rank: 34 },
  { usdaNutrientId: 1165, nutrientNumber: "404", name: "Thiamin", unit: "mg", category: "vitamin", dailyValue: 1.2, rank: 35 },
  { usdaNutrientId: 1166, nutrientNumber: "405", name: "Riboflavin", unit: "mg", category: "vitamin", dailyValue: 1.3, rank: 36 },
  { usdaNutrientId: 1167, nutrientNumber: "406", name: "Niacin", unit: "mg", category: "vitamin", dailyValue: 16, rank: 37 },
  { usdaNutrientId: 1175, nutrientNumber: "415", name: "Vitamin B-6", unit: "mg", category: "vitamin", dailyValue: 1.7, rank: 38 },
  { usdaNutrientId: 1177, nutrientNumber: "417", name: "Folate, total", unit: "µg", category: "vitamin", dailyValue: 400, rank: 39 },
  { usdaNutrientId: 1178, nutrientNumber: "418", name: "Vitamin B-12", unit: "µg", category: "vitamin", dailyValue: 2.4, rank: 40 },
  { usdaNutrientId: 1210, nutrientNumber: "454", name: "Tryptophan", unit: "g", category: "amino_acid", rank: 50 },
  { usdaNutrientId: 1211, nutrientNumber: "455", name: "Threonine", unit: "g", category: "amino_acid", rank: 51 },
  { usdaNutrientId: 1212, nutrientNumber: "456", name: "Isoleucine", unit: "g", category: "amino_acid", rank: 52 },
  { usdaNutrientId: 1213, nutrientNumber: "457", name: "Leucine", unit: "g", category: "amino_acid", rank: 53 },
  { usdaNutrientId: 1214, nutrientNumber: "458", name: "Lysine", unit: "g", category: "amino_acid", rank: 54 },
  { usdaNutrientId: 1215, nutrientNumber: "459", name: "Methionine", unit: "g", category: "amino_acid", rank: 55 },
  { usdaNutrientId: 1216, nutrientNumber: "460", name: "Cystine", unit: "g", category: "amino_acid", rank: 56 },
  { usdaNutrientId: 1217, nutrientNumber: "461", name: "Phenylalanine", unit: "g", category: "amino_acid", rank: 57 },
  { usdaNutrientId: 1218, nutrientNumber: "462", name: "Tyrosine", unit: "g", category: "amino_acid", rank: 58 },
  { usdaNutrientId: 1219, nutrientNumber: "463", name: "Valine", unit: "g", category: "amino_acid", rank: 59 },
  { usdaNutrientId: 1220, nutrientNumber: "464", name: "Arginine", unit: "g", category: "amino_acid", rank: 60 },
  { usdaNutrientId: 1221, nutrientNumber: "465", name: "Histidine", unit: "g", category: "amino_acid", rank: 61 },
  { usdaNutrientId: 1222, nutrientNumber: "466", name: "Alanine", unit: "g", category: "amino_acid", rank: 62 },
  { usdaNutrientId: 1223, nutrientNumber: "467", name: "Aspartic acid", unit: "g", category: "amino_acid", rank: 63 },
  { usdaNutrientId: 1224, nutrientNumber: "468", name: "Glutamic acid", unit: "g", category: "amino_acid", rank: 64 },
  { usdaNutrientId: 1225, nutrientNumber: "469", name: "Glycine", unit: "g", category: "amino_acid", rank: 65 },
  { usdaNutrientId: 1226, nutrientNumber: "470", name: "Proline", unit: "g", category: "amino_acid", rank: 66 },
  { usdaNutrientId: 1227, nutrientNumber: "471", name: "Serine", unit: "g", category: "amino_acid", rank: 67 },
];

export const NUTRIENT_BY_USDA_ID = new Map(
  NUTRIENT_REGISTRY.map((n) => [n.usdaNutrientId, n])
);

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 200);
}

export function fdcUrl(fdcId: number): string {
  return `https://fdc.nal.usda.gov/fdc-app.html#/food-details/${fdcId}/nutrients`;
}
