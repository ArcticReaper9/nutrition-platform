import { NextRequest, NextResponse } from "next/server";
import { runNutritionAssistant } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { message, foodSlug, compareIds } = body as {
    message?: string;
    foodSlug?: string;
    compareIds?: string[];
  };

  if (!message?.trim()) {
    return NextResponse.json({ error: "message required" }, { status: 400 });
  }

  const result = await runNutritionAssistant(message, { foodSlug, compareIds });
  return NextResponse.json(result);
}
