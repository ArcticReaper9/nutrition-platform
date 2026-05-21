"use client";

import type { NutrientRow } from "@nutrition/shared";
import { cn, formatAmount, scaleAmount } from "@/lib/utils";
import { CitationPopover } from "./citation-popover";

interface Props {
  rows: NutrientRow[];
  servingG?: number;
  density?: "compact" | "comfortable" | "spreadsheet";
  showDv?: boolean;
  researchMode?: boolean;
  foodSlug?: string;
}

export function NutrientTable({
  rows,
  servingG = 100,
  density = "comfortable",
  showDv = true,
  researchMode = false,
}: Props) {
  const tableClass =
    density === "spreadsheet"
      ? "table-spreadsheet w-full"
      : density === "compact"
        ? "table-compact w-full"
        : "w-full text-sm";

  return (
    <div className="overflow-x-auto rounded-lg border border-surface-border">
      <table className={cn(tableClass, "divide-y divide-surface-border")}>
        <thead className="bg-surface-elevated text-left text-xs uppercase text-gray-500">
          <tr>
            <th className="px-3 py-2">Nutrient</th>
            <th className="px-3 py-2 text-right">Amount</th>
            {showDv && <th className="px-3 py-2 text-right">% DV</th>}
            {researchMode && (
              <>
                <th className="px-3 py-2">Confidence</th>
                <th className="px-3 py-2">Method</th>
                <th className="px-3 py-2">Source</th>
              </>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-border/50">
          {rows.map((row) => {
            const scaled = scaleAmount(row.amount, servingG);
            return (
              <tr key={row.nutrientId} className="hover:bg-surface-elevated/50">
                <td className="px-3 py-2 font-medium">{row.name}</td>
                <td className="px-3 py-2 text-right font-mono text-accent">
                  {formatAmount(scaled, row.unit)}
                </td>
                {showDv && (
                  <td className="px-3 py-2 text-right text-gray-400">
                    {row.percentDv != null ? `${row.percentDv}%` : "—"}
                  </td>
                )}
                {researchMode && (
                  <>
                    <td className="px-3 py-2 text-xs capitalize text-gray-500">
                      {row.confidence ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-500">
                      {row.method ?? "—"}
                    </td>
                    <td className="px-3 py-2">
                      <CitationPopover nutrientName={row.name} />
                    </td>
                  </>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
