"use client";

import { useState } from "react";

export function CitationPopover({ nutrientName }: { nutrientName: string }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="text-xs text-accent hover:underline"
        aria-label={`Citations for ${nutrientName}`}
      >
        FDC ref
      </button>
      {open && (
        <div className="absolute right-0 z-10 mt-1 w-64 rounded-lg border border-surface-border bg-surface-elevated p-3 text-xs shadow-xl">
          <p className="font-medium">USDA FoodData Central</p>
          <p className="mt-1 text-gray-400">
            Nutrient values sourced from FDC analytical or calculated profiles.
          </p>
          <a
            href="https://fdc.nal.usda.gov/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block text-accent hover:underline"
          >
            fdc.nal.usda.gov →
          </a>
        </div>
      )}
    </span>
  );
}
