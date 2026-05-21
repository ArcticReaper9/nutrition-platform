import { NextRequest, NextResponse } from "next/server";
import { exportFoodRaw } from "@/lib/foods";

function toCsv(data: Record<string, unknown>[]): string {
  if (!data.length) return "";
  const headers = Object.keys(data[0]);
  const rows = data.map((row) =>
    headers.map((h) => JSON.stringify(row[h] ?? "")).join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  const format = req.nextUrl.searchParams.get("format") ?? "json";
  const slugs = req.nextUrl.searchParams.get("slugs")?.split(",") ?? (slug ? [slug] : []);

  if (!slugs.length) {
    return NextResponse.json({ error: "slug or slugs required" }, { status: 400 });
  }

  const exports = [];
  for (const s of slugs) {
    const raw = await exportFoodRaw(s.trim());
    if (raw) exports.push(raw);
  }

  if (format === "csv") {
    const rows = exports.flatMap((e) =>
      e.food.nutrients.map((n) => ({
        food: e.food.canonicalName,
        slug: e.food.slug,
        fdcId: e.food.fdcId,
        nutrient: n.name,
        amount: n.amount,
        unit: n.unit,
        category: n.category,
        confidence: n.confidence,
        method: n.method,
      }))
    );
    return new NextResponse(toCsv(rows), {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="export.csv"`,
      },
    });
  }

  if (format === "tsv") {
    const rows = exports.flatMap((e) =>
      e.food.nutrients.map((n) => ({
        food: e.food.canonicalName,
        nutrient: n.name,
        amount: n.amount,
        unit: n.unit,
      }))
    );
    const csv = toCsv(rows).replace(/,/g, "\t");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/tab-separated-values",
        "Content-Disposition": `attachment; filename="export.tsv"`,
      },
    });
  }

  return NextResponse.json(exports, {
    headers:
      format === "download"
        ? { "Content-Disposition": `attachment; filename="export.json"` }
        : undefined,
  });
}
