import { NextRequest, NextResponse } from "next/server";
import { searchFoods } from "@/lib/search";
import { cacheGet, cacheSet } from "@/lib/redis";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const params = {
    q: sp.get("q") ?? undefined,
    category: sp.get("category") ?? undefined,
    dataType: sp.get("dataType") ?? undefined,
    hasCompounds: sp.get("hasCompounds") === "true",
    hasAminoAcids: sp.get("hasAminoAcids") === "true",
    minPotassium: sp.get("minPotassium")
      ? Number(sp.get("minPotassium"))
      : undefined,
    limit: Number(sp.get("limit") ?? 25),
    offset: Number(sp.get("offset") ?? 0),
  };

  const cacheKey = `search:${JSON.stringify(params)}`;
  const cached = await cacheGet<{ hits: unknown[]; total: number; source: string }>(cacheKey);
  if (cached) return NextResponse.json(cached);

  const result = await searchFoods(params);
  await cacheSet(cacheKey, result, 120);
  return NextResponse.json(result);
}
