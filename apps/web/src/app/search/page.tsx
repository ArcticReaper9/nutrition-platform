"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useLayoutStore } from "@/store/layout";
import type { FoodSearchResult } from "@nutrition/shared";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [dataType, setDataType] = useState("");
  const [hasCompounds, setHasCompounds] = useState(false);
  const [minPotassium, setMinPotassium] = useState("");
  const { addCompare, filterPresets, saveFilterPreset } = useLayoutStore();

  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (dataType) params.set("dataType", dataType);
  if (hasCompounds) params.set("hasCompounds", "true");
  if (minPotassium) params.set("minPotassium", minPotassium);

  const { data, isLoading } = useQuery({
    queryKey: ["search", params.toString()],
    queryFn: async () => {
      const res = await fetch(`/api/foods/search?${params}`);
      return res.json() as Promise<{
        hits: FoodSearchResult[];
        total: number;
        source: string;
      }>;
    },
    enabled: q.length >= 1 || !!category || !!dataType || hasCompounds,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Food Search</h1>
      <div className="grid gap-4 rounded-xl border border-surface-border bg-surface-elevated p-4 md:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          placeholder="Search foods..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="rounded-lg border border-surface-border bg-surface px-3 py-2 lg:col-span-2"
        />
        <input
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-surface-border bg-surface px-3 py-2"
        />
        <select
          value={dataType}
          onChange={(e) => setDataType(e.target.value)}
          className="rounded-lg border border-surface-border bg-surface px-3 py-2"
        >
          <option value="">All data types</option>
          <option value="foundation_food">Foundation</option>
          <option value="sr_legacy_food">SR Legacy</option>
          <option value="branded_food">Branded</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={hasCompounds}
            onChange={(e) => setHasCompounds(e.target.checked)}
          />
          Has compounds
        </label>
        <input
          type="number"
          placeholder="Min potassium (mg)"
          value={minPotassium}
          onChange={(e) => setMinPotassium(e.target.value)}
          className="rounded-lg border border-surface-border bg-surface px-3 py-2"
        />
        <button
          type="button"
          onClick={() =>
            saveFilterPreset("custom", {
              q,
              category,
              dataType,
              hasCompounds: String(hasCompounds),
            })
          }
          className="text-xs text-accent hover:underline"
        >
          Save filter preset
        </button>
      </div>

      {filterPresets.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filterPresets.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setQ(p.params.q ?? "");
                setCategory(p.params.category ?? "");
                setDataType(p.params.dataType ?? "");
              }}
              className="rounded-full border border-surface-border px-3 py-1 text-xs"
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {isLoading && <p className="text-gray-500">Searching...</p>}
      {data && (
        <p className="text-sm text-gray-500">
          {data.total} results via {data.source}
        </p>
      )}
      <ul className="divide-y divide-surface-border rounded-xl border border-surface-border">
        {(data?.hits ?? []).map((food) => (
          <li
            key={food.id}
            className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-surface-elevated/50"
          >
            <div>
              <Link
                href={`/food/${food.slug}`}
                className="font-medium hover:text-accent"
              >
                {food.canonicalName}
              </Link>
              <p className="text-xs text-gray-500">
                {food.foodCategory}
                {food.fdcDataType && ` · ${food.fdcDataType}`}
                {food.hasCompounds && " · compounds"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => addCompare(food.id)}
                className="rounded border border-surface-border px-2 py-1 text-xs hover:bg-surface-elevated"
              >
                + Compare
              </button>
              <Link
                href={`/food/${food.slug}`}
                className="rounded bg-accent/20 px-2 py-1 text-xs text-accent"
              >
                View
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
