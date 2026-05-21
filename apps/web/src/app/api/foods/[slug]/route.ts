import { NextRequest, NextResponse } from "next/server";
import { getFoodBySlug } from "@/lib/foods";
import { cacheGet, cacheSet } from "@/lib/redis";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const cacheKey = `food:${slug}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return NextResponse.json(cached);

  const food = await getFoodBySlug(slug);
  if (!food) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await cacheSet(cacheKey, food, 600);
  return NextResponse.json(food);
}
