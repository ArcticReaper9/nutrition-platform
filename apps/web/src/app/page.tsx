import Link from "next/link";
import { PHASE2_FEATURES } from "@nutrition/shared";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="space-y-4 py-8">
        <h1 className="text-4xl font-bold tracking-tight text-balance">
          Comprehensive nutrition intelligence
        </h1>
        <p className="max-w-2xl text-lg text-gray-400">
          Full-spectrum food composition: macronutrients, amino acids, fatty acids,
          vitamins, minerals, phytochemicals, and compounds — with research-grade exports
          and an AI assistant grounded in USDA FDC and FooDB data.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/search"
            className="rounded-lg bg-accent px-5 py-2.5 font-medium text-black hover:bg-accent-muted"
          >
            Search foods
          </Link>
          <Link
            href="/compare"
            className="rounded-lg border border-surface-border px-5 py-2.5 hover:bg-surface-elevated"
          >
            Compare foods
          </Link>
          <Link
            href="/assistant"
            className="rounded-lg border border-surface-border px-5 py-2.5 hover:bg-surface-elevated"
          >
            AI Assistant
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            title: "Information-dense UI",
            desc: "Customizable panels, compact/spreadsheet density, serving calculator",
          },
          {
            title: "Research Mode",
            desc: "Raw data tables, CSV/JSON/TSV export, FDC mapping, citations",
          },
          {
            title: "Compound layer",
            desc: "Phytochemicals, metabolites, pigments linked via FooDB",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="rounded-xl border border-surface-border bg-surface-elevated p-5"
          >
            <h3 className="font-semibold text-accent">{f.title}</h3>
            <p className="mt-2 text-sm text-gray-400">{f.desc}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Coming in Phase 2</h2>
        <div className="flex flex-wrap gap-2">
          {PHASE2_FEATURES.map((f) => (
            <span
              key={f.id}
              className="rounded-full border border-surface-border bg-surface-elevated px-3 py-1 text-xs text-gray-400"
            >
              {f.label}
            </span>
          ))}
        </div>
      </section>

      <p className="text-xs text-gray-500">
        Data: U.S. Department of Agriculture, FoodData Central (CC0). Compounds: FooDB.
        Not medical advice.
      </p>
    </div>
  );
}
