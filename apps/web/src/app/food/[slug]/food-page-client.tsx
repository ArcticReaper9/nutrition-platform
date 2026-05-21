"use client";

import type { FoodDetail } from "@nutrition/shared";
import { useLayoutStore } from "@/store/layout";
import { FoodPanels } from "@/components/food-panels";
import { MedicalModeBanner } from "@/components/medical-mode-banner";

export function FoodPageClient({ food }: { food: FoodDetail }) {
  const { addCompare, mode } = useLayoutStore();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{food.canonicalName}</h1>
          <p className="text-gray-400">{food.foodCategory}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {food.dataTypes.map((t) => (
              <span
                key={t}
                className="rounded bg-surface-elevated px-2 py-0.5 text-xs capitalize"
              >
                {t.replace(/_/g, " ")}
              </span>
            ))}
            {food.fdcId && (
              <span className="rounded bg-accent/10 px-2 py-0.5 text-xs text-accent">
                FDC {food.fdcId}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => addCompare(food.id)}
          className="rounded-lg border border-surface-border px-4 py-2 text-sm hover:bg-surface-elevated"
        >
          Add to compare
        </button>
      </div>
      {mode === "medical" && <MedicalModeBanner />}
      <FoodPanels food={food} />
    </div>
  );
}
