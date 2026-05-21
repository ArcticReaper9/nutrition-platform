"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useLayoutStore } from "@/store/layout";
import type { FoodDetail } from "@nutrition/shared";
import { cn, formatAmount } from "@/lib/utils";

export default function ComparePage() {
  const { compareIds, removeCompare, clearCompare } = useLayoutStore();
  const [goal, setGoal] = useState<"max" | "min">("max");

  const { data } = useQuery({
    queryKey: ["compare", compareIds.join(",")],
    queryFn: async () => {
      if (!compareIds.length) return { foods: [] as FoodDetail[] };
      const res = await fetch(`/api/compare?ids=${compareIds.join(",")}`);
      return res.json() as Promise<{ foods: FoodDetail[] }>;
    },
    enabled: compareIds.length > 0,
  });

  const foods = data?.foods ?? [];
  const allNutrients = new Map<string, { name: string; unit: string; values: number[] }>();

  for (const food of foods) {
    for (const n of food.nutrients) {
      const key = n.nutrientId;
      if (!allNutrients.has(key)) {
        allNutrients.set(key, { name: n.name, unit: n.unit, values: [] });
      }
    }
  }

  const rows = Array.from(allNutrients.entries()).map(([id, meta]) => {
    const values = foods.map(
      (f) => f.nutrients.find((n) => n.nutrientId === id)?.amount ?? null
    );
    const numeric = values.filter((v): v is number => v != null);
    const best =
      numeric.length > 0
        ? goal === "max"
          ? Math.max(...numeric)
          : Math.min(...numeric)
        : null;
    return { id, ...meta, values, best };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Full-Spectrum Comparison</h1>
        {compareIds.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="text-sm text-gray-500 hover:text-white"
          >
            Clear all
          </button>
        )}
      </div>
      <p className="text-sm text-gray-400">
        Compare up to 8 foods. Add foods from search or food detail pages.
      </p>
      <div className="flex gap-2">
        <span className="text-sm text-gray-500">Highlight:</span>
        <button
          type="button"
          onClick={() => setGoal("max")}
          className={cn(
            "rounded px-2 py-1 text-xs",
            goal === "max" ? "bg-accent text-black" : "border border-surface-border"
          )}
        >
          Best (max)
        </button>
        <button
          type="button"
          onClick={() => setGoal("min")}
          className={cn(
            "rounded px-2 py-1 text-xs",
            goal === "min" ? "bg-accent text-black" : "border border-surface-border"
          )}
        >
          Best (min)
        </button>
      </div>

      {foods.length === 0 ? (
        <p className="text-gray-500">
          No foods selected.{" "}
          <Link href="/search" className="text-accent hover:underline">
            Search foods
          </Link>{" "}
          to add.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-surface-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border bg-surface-elevated">
                <th className="px-3 py-2 text-left">Nutrient</th>
                {foods.map((f) => (
                  <th key={f.id} className="px-3 py-2 text-right">
                    <Link href={`/food/${f.slug}`} className="hover:text-accent">
                      {f.canonicalName}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeCompare(f.id)}
                      className="ml-2 text-gray-500 hover:text-red-400"
                      aria-label="Remove"
                    >
                      ×
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 40).map((row) => (
                <tr key={row.id} className="border-b border-surface-border/30">
                  <td className="px-3 py-2">{row.name}</td>
                  {row.values.map((v, i) => (
                    <td
                      key={i}
                      className={cn(
                        "px-3 py-2 text-right font-mono",
                        v != null && v === row.best && "bg-accent/15 text-accent"
                      )}
                    >
                      {v != null ? formatAmount(v, row.unit) : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
