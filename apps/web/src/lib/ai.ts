import OpenAI from "openai";
import type { FoodDetail } from "@nutrition/shared";
import { searchFoods } from "./search";
import { getFoodBySlug, getFoodsByIds } from "./foods";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const SYSTEM_PROMPT = `You are the AI Nutrition Assistant for NutriSpectrum, a comprehensive food composition platform.
Rules:
- Never provide medical diagnoses or treatment advice. Say "consult a healthcare professional" for medical questions.
- Only cite nutrient values that appear in the provided context. If data is missing, say so explicitly.
- Always mention data sources (USDA FoodData Central, FooDB) when discussing numbers.
- For Medical Mode questions, explain general nutrient considerations without prescribing diets.`;

export async function runNutritionAssistant(
  message: string,
  context?: { foodSlug?: string; compareIds?: string[] }
): Promise<{ reply: string; toolsUsed: string[] }> {
  const toolsUsed: string[] = [];
  let contextBlock = "";

  if (context?.foodSlug) {
    const food = await getFoodBySlug(context.foodSlug);
    if (food) {
      toolsUsed.push("get_food_details");
      contextBlock += `\nCurrent food: ${JSON.stringify(summarizeFood(food))}`;
    }
  }

  if (context?.compareIds?.length) {
    const foods = await getFoodsByIds(context.compareIds);
    toolsUsed.push("compare_foods");
    contextBlock += `\nComparison foods: ${JSON.stringify(foods.map(summarizeFood))}`;
  }

  const searchMatch = message.match(/search(?:\s+for)?\s+(.+)/i);
  if (searchMatch) {
    const { hits } = await searchFoods({ q: searchMatch[1].trim(), limit: 5 });
    toolsUsed.push("search_foods");
    contextBlock += `\nSearch results: ${JSON.stringify(hits.map((h) => ({ name: h.canonicalName, slug: h.slug, fdcId: h.fdcId })))}`;
  }

  if (!openai) {
    return {
      reply: `**Demo mode** (set OPENAI_API_KEY for full AI)\n\nBased on available data:${contextBlock || "\nNo food context loaded. Try opening a food page or ask \"search for spinach\"."}\n\nTools used: ${toolsUsed.join(", ") || "none"}\n\n*Not medical advice. Data from USDA FDC & FooDB.*`,
      toolsUsed,
    };
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `${message}\n\n---\nContext:${contextBlock || " none"}`,
      },
    ],
    max_tokens: 800,
    temperature: 0.3,
  });

  return {
    reply: completion.choices[0]?.message?.content ?? "No response generated.",
    toolsUsed,
  };
}

function summarizeFood(food: FoodDetail) {
  const macros = food.nutrients.filter((n) => n.category === "macronutrient");
  return {
    name: food.canonicalName,
    slug: food.slug,
    fdcId: food.fdcId,
    fdcUrl: food.fdcUrl,
    macros: macros.map((m) => `${m.name}: ${m.amount}${m.unit}`),
    compoundCount: food.compounds.length,
    sources: food.sourceRecords,
  };
}

export const AI_TOOLS = [
  { name: "search_foods", description: "Search the food database by name" },
  { name: "get_food_details", description: "Get full nutrient profile for current food" },
  { name: "compare_foods", description: "Compare multiple foods in workspace" },
  { name: "explain_nutrient", description: "Explain what a nutrient does" },
  { name: "list_sources", description: "List data provenance for current food" },
] as const;
