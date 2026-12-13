import { snapshotOf, sumNutrition } from "@/domain/calculator";
import { MEAL_TYPES } from "@/domain/schemas";
import type { Meal, MealType, Nutrition } from "@/domain/types";

/** Local-day range for a day offset (0 = today, -1 = yesterday). */
export function dayRange(offset: number, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  return { start, end, from: start.toISOString(), to: end.toISOString() };
}

export function dayTitle(offset: number, now = new Date()) {
  const { start } = dayRange(offset, now);
  const date = start.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  const title =
    offset === 0 ? "Today" : offset === -1 ? "Yesterday" : start.toLocaleDateString("en-IN", { weekday: "long" });
  return { title, date };
}

/** The daily summary is derived from saved snapshots (Database.md rule 5). */
export function mealNutrition(meal: Meal): Nutrition {
  return sumNutrition(meal.items.map(snapshotOf));
}

export function summarizeDay(meals: Meal[]): Nutrition {
  return sumNutrition(meals.map(mealNutrition));
}

export function groupByMealType(meals: Meal[]): Record<MealType, Meal[]> {
  const groups = Object.fromEntries(MEAL_TYPES.map((t) => [t, [] as Meal[]])) as Record<MealType, Meal[]>;
  for (const m of meals) groups[m.meal_type].push(m);
  return groups;
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase();
}
