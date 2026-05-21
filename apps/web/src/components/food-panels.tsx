"use client";

import { useState } from "react";
import type { FoodDetail } from "@nutrition/shared";
import { useLayoutStore } from "@/store/layout";
import { NutrientTable } from "./nutrient-table";
import { ServingCalculator } from "./serving-calculator";
import { PanelLayoutControls } from "./panel-layout";
import { PHASE2_FEATURES } from "@nutrition/shared";

export function FoodPanels({ food }: { food: FoodDetail }) {
  const { panels, mode, density } = useLayoutStore();
  const [servingG, setServingG] = useState(100);
  const researchMode = mode === "research";

  const visiblePanels = panels
    .filter((p) => p.visible)
    .sort((a, b) => a.order - b.order);

  const byCategory = (cat: string) =>
    food.nutrients.filter((n) => n.category === cat);

  const panelContent: Record<string, React.ReactNode> = {
    macros: (
      <NutrientTable
        rows={byCategory("macronutrient")}
        servingG={servingG}
        density={density}
        researchMode={researchMode}
      />
    ),
    vitamins: (
      <NutrientTable
        rows={byCategory("vitamin")}
        servingG={servingG}
        density={density}
        researchMode={researchMode}
      />
    ),
    minerals: (
      <NutrientTable
        rows={byCategory("mineral")}
        servingG={servingG}
        density={density}
        researchMode={researchMode}
      />
    ),
    amino_acids: (
      <NutrientTable
        rows={byCategory("amino_acid")}
        servingG={servingG}
        density={density}
        researchMode={researchMode}
      />
    ),
    fatty_acids: (
      <NutrientTable
        rows={food.nutrients.filter(
          (n) => n.category === "fatty_acid" || n.name.toLowerCase().includes("fatty")
        )}
        servingG={servingG}
        density={density}
        researchMode={researchMode}
      />
    ),
    compounds: (
      <div>
        {food.compounds.length === 0 ? (
          <p className="text-sm text-gray-500">
            Compound data not available for this food. FooDB linkage in progress.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500">
                <th className="py-2">Compound</th>
                <th>Class</th>
                <th>Match</th>
              </tr>
            </thead>
            <tbody>
              {food.compounds.map((c) => (
                <tr key={c.id} className="border-t border-surface-border/50">
                  <td className="py-2 font-medium">{c.name}</td>
                  <td className="text-gray-400">{c.compoundClass ?? "—"}</td>
                  <td className="text-gray-500">
                    {c.matchScore ? `${(c.matchScore * 100).toFixed(0)}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {food.compoundCoveragePct != null && (
          <p className="mt-2 text-xs text-gray-500">
            Coverage: {food.compoundCoveragePct}% of known compounds
          </p>
        )}
      </div>
    ),
    provenance: (
      <div className="space-y-3 text-sm">
        {food.sourceRecords.map((s, i) => (
          <div key={i} className="rounded border border-surface-border p-3">
            <span className="font-medium capitalize">{s.source}</span>
            <span className="text-gray-500"> — ID {s.externalId}</span>
            {s.dataType && (
              <span className="ml-2 rounded bg-surface px-1.5 text-xs">{s.dataType}</span>
            )}
          </div>
        ))}
        {food.fdcUrl && (
          <a
            href={food.fdcUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            View on USDA FoodData Central (FDC {food.fdcId}) →
          </a>
        )}
      </div>
    ),
    scores: (
      <div className="space-y-2">
        {food.scores.map((s) => (
          <div key={s.scoreType} className="flex justify-between text-sm">
            <span className="capitalize">{s.scoreType.replace(/_/g, " ")}</span>
            <span>{s.available ? (s.value ?? s.valueText ?? "—") : "Phase 2"}</span>
          </div>
        ))}
        {PHASE2_FEATURES.slice(0, 4).map((f) => (
          <div key={f.id} className="text-xs text-gray-500">
            {f.label} — coming Phase {f.phase}
          </div>
        ))}
      </div>
    ),
    allergens: (
      <p className="text-sm text-gray-500">
        {food.allergens.length
          ? food.allergens.map((a) => a.allergen).join(", ")
          : "No allergen tags (Phase 2: Open Food Facts)"}
      </p>
    ),
    micronutrients: (
      <NutrientTable
        rows={food.nutrients.filter(
          (n) => n.category === "vitamin" || n.category === "mineral"
        )}
        servingG={servingG}
        density={density}
        researchMode={researchMode}
      />
    ),
  };

  const labels: Record<string, string> = {
    macros: "Macronutrients",
    vitamins: "Vitamins",
    minerals: "Minerals",
    amino_acids: "Amino Acids",
    fatty_acids: "Fatty Acids",
    compounds: "Compounds (FooDB)",
    provenance: "Data Sources",
    scores: "Derived Scores",
    allergens: "Allergens",
    micronutrients: "Micronutrients",
  };

  return (
    <div className="space-y-6">
      <PanelLayoutControls />
      <ServingCalculator onServingChange={setServingG} />
      {researchMode && (
        <div className="flex gap-2">
          <a
            href={`/api/foods/export?slug=${food.slug}&format=json`}
            className="rounded border border-surface-border px-3 py-1.5 text-xs hover:bg-surface-elevated"
          >
            Export JSON
          </a>
          <a
            href={`/api/foods/export?slug=${food.slug}&format=csv`}
            className="rounded border border-surface-border px-3 py-1.5 text-xs hover:bg-surface-elevated"
          >
            Export CSV
          </a>
          <a
            href={`/api/foods/export?slug=${food.slug}&format=tsv`}
            className="rounded border border-surface-border px-3 py-1.5 text-xs hover:bg-surface-elevated"
          >
            Export TSV
          </a>
        </div>
      )}
      {visiblePanels.map((p) => (
        <section key={p.id} className="space-y-3">
          <h2 className="text-lg font-semibold">{labels[p.id] ?? p.id}</h2>
          {panelContent[p.id]}
        </section>
      ))}
    </div>
  );
}
