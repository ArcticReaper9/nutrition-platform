import { NextRequest, NextResponse } from "next/server";
import { getFoodsByIds } from "@/lib/foods";

export async function GET(req: NextRequest) {
  const ids = req.nextUrl.searchParams.get("ids")?.split(",").filter(Boolean) ?? [];
  if (!ids.length) {
    return NextResponse.json({ error: "ids required" }, { status: 400 });
  }
  const foods = await getFoodsByIds(ids.slice(0, 8));
  return NextResponse.json({ foods });
}
