"use client";

import { useState } from "react";

const PRESETS = [
  { label: "100g", grams: 100 },
  { label: "1 oz", grams: 28.35 },
  { label: "1 cup", grams: 240 },
  { label: "1 serving", grams: 85 },
];

interface Props {
  onServingChange: (grams: number) => void;
}

export function ServingCalculator({ onServingChange }: Props) {
  const [grams, setGrams] = useState(100);
  const [custom, setCustom] = useState("");

  function update(g: number) {
    setGrams(g);
    onServingChange(g);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-surface-border bg-surface-elevated p-3">
      <span className="text-sm font-medium text-gray-400">Serving size:</span>
      {PRESETS.map((p) => (
        <button
          key={p.label}
          type="button"
          onClick={() => update(p.grams)}
          className={`rounded px-2.5 py-1 text-xs ${
            grams === p.grams
              ? "bg-accent text-black"
              : "border border-surface-border hover:bg-surface"
          }`}
        >
          {p.label}
        </button>
      ))}
      <div className="flex items-center gap-1">
        <input
          type="number"
          value={custom || grams}
          onChange={(e) => {
            setCustom(e.target.value);
            const v = parseFloat(e.target.value);
            if (!isNaN(v) && v > 0) update(v);
          }}
          className="w-20 rounded border border-surface-border bg-surface px-2 py-1 text-sm"
          min={1}
        />
        <span className="text-xs text-gray-500">g</span>
      </div>
    </div>
  );
}
