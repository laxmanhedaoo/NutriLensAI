import type { MealType } from "./types";

/** How each household unit is worded and which quick quantities to offer. */
type UnitInfo = { one: string; many: string; options: number[]; step: number };

const UNITS: Record<string, UnitInfo> = {
  roti: { one: "roti", many: "rotis", options: [1, 2, 3, 4], step: 1 },
  piece: { one: "piece", many: "pieces", options: [1, 2, 3, 4], step: 1 },
  katori: { one: "katori", many: "katori", options: [0.5, 1, 1.5, 2], step: 0.5 },
  plate: { one: "plate", many: "plates", options: [0.5, 1, 1.5], step: 0.5 },
  cup: { one: "cup", many: "cups", options: [0.5, 1, 2], step: 0.5 },
  glass: { one: "glass", many: "glasses", options: [0.5, 1, 2], step: 0.5 },
  tsp: { one: "tsp", many: "tsp", options: [1, 2, 3], step: 1 },
  tbsp: { one: "tbsp", many: "tbsp", options: [1, 2, 3], step: 1 },
};

export const MAX_QUANTITY = 10;

export function unitInfo(unit: string): UnitInfo {
  return UNITS[unit] ?? { one: unit, many: unit, options: [1, 2, 3], step: 1 };
}

/** 0.5 → "½", 1.5 → "1½" */
export function formatQuantity(q: number): string {
  const whole = Math.floor(q);
  const half = q - whole >= 0.5;
  return `${whole || ""}${half ? "½" : ""}` || "0";
}

export function portionLabel(unit: string, quantity: number): string {
  const u = unitInfo(unit);
  return `${formatQuantity(quantity)} ${quantity <= 1 ? u.one : u.many}`;
}

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Evening snack",
  dinner: "Dinner",
};

export function defaultMealType(date = new Date()): MealType {
  const h = date.getHours();
  if (h < 11) return "breakfast";
  if (h < 16) return "lunch";
  if (h < 19) return "snack";
  return "dinner";
}
