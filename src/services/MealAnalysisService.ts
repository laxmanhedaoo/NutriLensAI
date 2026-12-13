import { calculateItem, CONFIDENCE } from "@/domain/calculator";
import type { EditableItem, Food, MealItem, MealItemInput, RecognitionResult } from "@/domain/types";

export const UNRECOGNISED_LABEL = "Unrecognised item";

/**
 * Turns a recognition result into reviewable items.
 * Low-confidence results, or dishes missing from the food reference, become unrecognised items —
 * we never guess a dish or borrow another food's nutrition.
 */
export function buildEditableItems(result: RecognitionResult, foodsById: Map<string, Food>): EditableItem[] {
  return result.items.map((r, i) => {
    const food = r.food_id ? foodsById.get(r.food_id) : undefined;
    const accepted = food !== undefined && r.confidence >= CONFIDENCE.ACCEPT_FROM;
    const portion = accepted ? (food.portions.find((p) => p.unit === r.portion_unit) ?? food.portions[0]) : null;
    return {
      uid: crypto.randomUUID(),
      n: i + 1,
      food_id: accepted ? food.id : null,
      label: accepted ? food.name : (r.label ?? UNRECOGNISED_LABEL),
      portion_id: portion?.id ?? null,
      quantity: accepted ? r.quantity : 1,
      confidence: r.confidence,
      is_user_edited: false,
      marker: r.marker,
    };
  });
}

/** Builds the saved form of an item, with its nutrition snapshot (Database.md rules 1–4). */
export function toMealItemInput(item: EditableItem, foodsById: Map<string, Food>): MealItemInput {
  const food = item.food_id ? foodsById.get(item.food_id) : undefined;
  const calc = calculateItem(food, item.portion_id, item.quantity);
  return {
    food_id: food ? food.id : null,
    label: food ? food.name : item.label,
    portion_id: calc.portion_id,
    quantity: item.quantity,
    estimated_grams: calc.estimated_grams,
    confidence: item.confidence,
    is_user_edited: item.is_user_edited,
    calories: calc.nutrition?.calories ?? null,
    protein_g: calc.nutrition?.protein_g ?? null,
    carbs_g: calc.nutrition?.carbs_g ?? null,
    fat_g: calc.nutrition?.fat_g ?? null,
    fibre_g: calc.nutrition?.fibre_g ?? null,
  };
}

export function mealItemToEditable(item: MealItem, n: number): EditableItem {
  return {
    uid: item.id,
    n,
    food_id: item.food_id,
    label: item.label,
    portion_id: item.portion_id,
    quantity: item.quantity,
    confidence: item.confidence,
    is_user_edited: item.is_user_edited,
    marker: null,
  };
}

/** Re-applies edits to saved items and recalculates their snapshots (Database.md rule 3). */
export function applyEditsToMealItems(
  mealId: string,
  previous: MealItem[],
  edited: EditableItem[],
  foodsById: Map<string, Food>,
): MealItem[] {
  return edited.map((e) => {
    const before = previous.find((p) => p.id === e.uid);
    const changed =
      !before ||
      before.food_id !== e.food_id ||
      before.portion_id !== e.portion_id ||
      before.quantity !== e.quantity ||
      before.is_user_edited !== e.is_user_edited;
    if (before && !changed) return before;
    const input = toMealItemInput({ ...e, is_user_edited: true }, foodsById);
    return { ...input, id: before?.id ?? e.uid, meal_id: mealId };
  });
}
