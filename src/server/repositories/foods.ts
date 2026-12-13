import "server-only";
import { db } from "@/lib/db";
import type { Food } from "@/domain/types";

const num = (d: unknown) => Number(d);

/** The trusted food reference with portions, as plain numbers. */
export async function listFoods(): Promise<Food[]> {
  const rows = await db().food.findMany({
    orderBy: { name: "asc" },
    include: { portions: { orderBy: { grams_per_unit: "asc" } } },
  });
  return rows.map((f) => ({
    id: f.id,
    name: f.name,
    aliases: f.aliases,
    region: f.region,
    calories_per_100g: num(f.calories_per_100g),
    protein_per_100g: num(f.protein_per_100g),
    carbs_per_100g: num(f.carbs_per_100g),
    fat_per_100g: num(f.fat_per_100g),
    fibre_per_100g: num(f.fibre_per_100g),
    data_source: f.data_source,
    portions: f.portions.map((p) => ({
      id: p.id,
      food_id: p.food_id,
      unit: p.unit,
      grams_per_unit: num(p.grams_per_unit),
    })),
  }));
}

export async function foodsById(): Promise<Map<string, Food>> {
  return new Map((await listFoods()).map((f) => [f.id, f]));
}
