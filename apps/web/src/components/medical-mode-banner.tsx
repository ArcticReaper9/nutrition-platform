"use client";

const PROFILES = [
  { id: "cardiovascular", label: "Cardiovascular", focus: "Na, sat fat, K" },
  { id: "diabetes", label: "Diabetes", focus: "Carbs, fiber, sugars" },
  { id: "ckd", label: "Kidney (CKD)", focus: "K, P, Na, protein" },
  { id: "gout", label: "Gout", focus: "Purines (Phase 2)" },
  { id: "ibs", label: "IBS", focus: "FODMAP (Phase 2)" },
];

export function MedicalModeBanner() {
  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
      <p className="text-sm font-medium text-amber-200">
        Medical Mode — informational only, not medical advice
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PROFILES.map((p) => (
          <span
            key={p.id}
            className="rounded border border-amber-500/20 px-2 py-1 text-xs text-amber-100/80"
            title={`Highlights: ${p.focus}`}
          >
            {p.label}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-amber-200/60">
        Full condition rule engine ships in Phase 2. Consult a healthcare professional.
      </p>
    </div>
  );
}
