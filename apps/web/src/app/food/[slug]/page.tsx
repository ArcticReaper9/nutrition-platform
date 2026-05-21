import { notFound } from "next/navigation";
import { getFoodBySlug } from "@/lib/foods";
import { FoodPageClient } from "./food-page-client";

export default async function FoodPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const food = await getFoodBySlug(slug);
  if (!food) notFound();
  return <FoodPageClient food={food} />;
}
