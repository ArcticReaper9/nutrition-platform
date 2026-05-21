"use client";

import { DEFAULT_PANELS, type PanelId } from "@nutrition/shared";
import { useLayoutStore } from "@/store/layout";
import { cn } from "@/lib/utils";

export function PanelLayoutControls() {
  const { panels, togglePanel, density, setDensity } = useLayoutStore();

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-lg border border-surface-border bg-surface-elevated p-3">
      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-gray-500">Panels:</span>
        {DEFAULT_PANELS.map((def) => {
          const p = panels.find((x) => x.id === def.id);
          return (
            <button
              key={def.id}
              type="button"
              onClick={() => togglePanel(def.id as PanelId)}
              className={cn(
                "rounded px-2 py-0.5 text-xs",
                p?.visible
                  ? "bg-accent/20 text-accent"
                  : "border border-surface-border text-gray-500"
              )}
            >
              {def.label}
            </button>
          );
        })}
      </div>
      <div className="flex gap-1">
        <span className="text-xs text-gray-500">Density:</span>
        {(["compact", "comfortable", "spreadsheet"] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDensity(d)}
            className={cn(
              "rounded px-2 py-0.5 text-xs capitalize",
              density === d ? "bg-accent text-black" : "text-gray-500 hover:text-white"
            )}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}
