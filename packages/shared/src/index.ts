export * from "./nutrients";
export * from "./panels";

export interface FoodSearchResult {
  id: string;
  slug: string;
  canonicalName: string;
  foodCategory?: string | null;
  brandOwner?: string | null;
  fdcId?: number | null;
  fdcDataType?: string | null;
  primarySource: string;
  hasCompounds: boolean;
  dataTypes: string[];
}

export interface NutrientRow {
  nutrientId: string;
  name: string;
  amount: number;
  unit: string;
  category: string;
  subcategory?: string | null;
  dailyValue?: number | null;
  percentDv?: number | null;
  minAmount?: number | null;
  maxAmount?: number | null;
  confidence?: string | null;
  method?: string | null;
}

export interface CompoundRow {
  id: string;
  name: string;
  commonName?: string | null;
  compoundClass?: string | null;
  kingdom?: string | null;
  concentrationMin?: number | null;
  concentrationMax?: number | null;
  concentrationUnit?: string | null;
  matchScore?: number | null;
}

export interface FoodDetail extends FoodSearchResult {
  description?: string | null;
  fdcUrl?: string | null;
  novaGroup?: number | null;
  processingLevel?: string | null;
  hasAminoAcids: boolean;
  hasFattyAcids: boolean;
  compoundCoveragePct?: number | null;
  sourceRecords: { source: string; externalId: string; dataType?: string; version?: string }[];
  nutrients: NutrientRow[];
  compounds: CompoundRow[];
  scores: { scoreType: string; value?: number | null; valueText?: string | null; available: boolean; phase?: number }[];
  allergens: { allergen: string; confidence?: string | null }[];
}

export const PHASE2_FEATURES = [
  { id: "glycemic", label: "Glycemic Index / Load / Insulin Index", phase: 2 },
  { id: "fodmap", label: "FODMAP Classification", phase: 2 },
  { id: "histamine", label: "Histamine Content", phase: 2 },
  { id: "medical", label: "Medical Mode (condition profiles)", phase: 2 },
  { id: "india", label: "India FCDB (IFCT, INDB)", phase: 2 },
  { id: "regional", label: "EuroFIR / Middle East / East Asia", phase: 2 },
  { id: "off", label: "Open Food Facts Barcodes", phase: 2 },
] as const;
