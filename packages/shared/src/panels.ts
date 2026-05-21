export type PanelId =
  | "macros"
  | "micronutrients"
  | "amino_acids"
  | "fatty_acids"
  | "vitamins"
  | "minerals"
  | "compounds"
  | "provenance"
  | "scores"
  | "allergens";

export interface PanelConfig {
  id: PanelId;
  label: string;
  description: string;
  defaultVisible: boolean;
  order: number;
}

export const DEFAULT_PANELS: PanelConfig[] = [
  { id: "macros", label: "Macronutrients", description: "Energy, protein, fat, carbs, fiber, sugars", defaultVisible: true, order: 0 },
  { id: "vitamins", label: "Vitamins", description: "Fat- and water-soluble vitamins", defaultVisible: true, order: 1 },
  { id: "minerals", label: "Minerals", description: "Macro and trace minerals", defaultVisible: true, order: 2 },
  { id: "amino_acids", label: "Amino Acids", description: "Essential and non-essential amino acid profile", defaultVisible: true, order: 3 },
  { id: "fatty_acids", label: "Fatty Acids", description: "Saturated, MUFA, PUFA, cholesterol", defaultVisible: true, order: 4 },
  { id: "compounds", label: "Compounds", description: "Phytochemicals, metabolites, flavor molecules (FooDB)", defaultVisible: true, order: 5 },
  { id: "provenance", label: "Data Sources", description: "FDC mapping, confidence, citations", defaultVisible: true, order: 6 },
  { id: "scores", label: "Derived Scores", description: "GI, inflammatory, FODMAP (Phase 2+)", defaultVisible: false, order: 7 },
  { id: "allergens", label: "Allergens", description: "Known allergen tags", defaultVisible: false, order: 8 },
  { id: "micronutrients", label: "All Micronutrients", description: "Combined vitamins and minerals view", defaultVisible: false, order: 9 },
];

export type ViewDensity = "compact" | "comfortable" | "spreadsheet";

export type UserMode = "standard" | "research" | "medical";

export interface LayoutState {
  panels: { id: PanelId; visible: boolean; order: number }[];
  density: ViewDensity;
  mode: UserMode;
  dvReference: "fda_2000" | "who" | "custom";
}

export function defaultLayout(): LayoutState {
  return {
    panels: DEFAULT_PANELS.map((p) => ({
      id: p.id,
      visible: p.defaultVisible,
      order: p.order,
    })),
    density: "comfortable",
    mode: "standard",
    dvReference: "fda_2000",
  };
}
