import type { Food, FoodPortion, MealItem, Nutrition } from "./types";

/**
 * The only place nutrition numbers are produced.
 * Values come from the Food reference (per 100 g) × estimated grams — never from AI.
 */

/** Below CHECK_BELOW the UI asks the user to check an item. Below ACCEPT_FROM it is treated as unrecognised. */
export const CONFIDENCE = { CHECK_BELOW: 0.8, ACCEPT_FROM: 0.5 } as const;

export const ZERO_NUTRITION: Nutrition = { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, fibre_g: 0 };

const round1 = (n: number) => Math.round(n * 10) / 10;

export function nutritionForGrams(food: Food, grams: number): Nutrition {
  const f = grams / 100;
  return {
    calories: Math.round(food.calories_per_100g * f),
    protein_g: round1(food.protein_per_100g * f),
    carbs_g: round1(food.carbs_per_100g * f),
    fat_g: round1(food.fat_per_100g * f),
    fibre_g: round1(food.fibre_per_100g * f),
  };
}

export function findPortion(food: Food, portionId: string | null | undefined): FoodPortion {
  return food.portions.find((p) => p.id === portionId) ?? food.portions[0];
}

export function gramsFor(portion: FoodPortion, quantity: number): number {
  return Math.round(portion.grams_per_unit * quantity);
}

export type ItemCalculation = {
  portion_id: string | null;
  estimated_grams: number | null;
  nutrition: Nutrition | null;
};

/** Unrecognised items (no food) get no nutrition at all. */
export function calculateItem(food: Food | undefined, portionId: string | null, quantity: number): ItemCalculation {
  if (!food) return { portion_id: null, estimated_grams: null, nutrition: null };
  const portion = findPortion(food, portionId);
  const grams = gramsFor(portion, quantity);
  return { portion_id: portion.id, estimated_grams: grams, nutrition: nutritionForGrams(food, grams) };
}

export function snapshotOf(item: Pick<MealItem, "calories" | "protein_g" | "carbs_g" | "fat_g" | "fibre_g">): Nutrition | null {
  if (item.calories === null) return null;
  return {
    calories: item.calories,
    protein_g: item.protein_g ?? 0,
    carbs_g: item.carbs_g ?? 0,
    fat_g: item.fat_g ?? 0,
    fibre_g: item.fibre_g ?? 0,
  };
}

export function sumNutrition(list: Array<Nutrition | null>): Nutrition {
  return list.reduce<Nutrition>(
    (acc, n) =>
      n
        ? {
            calories: acc.calories + n.calories,
            protein_g: round1(acc.protein_g + n.protein_g),
            carbs_g: round1(acc.carbs_g + n.carbs_g),
            fat_g: round1(acc.fat_g + n.fat_g),
            fibre_g: round1(acc.fibre_g + n.fibre_g),
          }
        : acc,
    ZERO_NUTRITION,
  );
}

export function needsCheck(confidence: number | null, isUserEdited: boolean): boolean {
  return !isUserEdited && confidence !== null && confidence < CONFIDENCE.CHECK_BELOW;
}
