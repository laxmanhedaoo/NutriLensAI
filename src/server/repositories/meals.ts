import "server-only";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { calculateItem } from "@/domain/calculator";
import type { Food, Meal, MealInput, MealItem, MealUpdate } from "@/domain/types";
import { badRequest, notFound } from "@/server/http";
import { foodsById } from "@/server/repositories/foods";

/* All functions take the owner's id and only ever touch that user's rows (GuardRails: ownership). */

const itemsInclude = { items: { orderBy: { position: "asc" } } } as const;
const numOrNull = (d: unknown) => (d === null || d === undefined ? null : Number(d));

type MealRow = Prisma.MealGetPayload<{ include: typeof itemsInclude }>;

function toMeal(row: MealRow): Meal {
  return {
    id: row.id,
    user_id: row.user_id,
    photo_url: row.photo_url,
    meal_type: row.meal_type as Meal["meal_type"],
    eaten_at: row.eaten_at.toISOString(),
    status: row.status as Meal["status"],
    created_at: row.created_at.toISOString(),
    items: row.items.map((i) => ({
      id: i.id,
      meal_id: i.meal_id,
      food_id: i.food_id,
      label: i.label,
      portion_id: i.portion_id,
      quantity: Number(i.quantity),
      estimated_grams: numOrNull(i.estimated_grams),
      confidence: numOrNull(i.confidence),
      is_user_edited: i.is_user_edited,
      calories: numOrNull(i.calories),
      protein_g: numOrNull(i.protein_g),
      carbs_g: numOrNull(i.carbs_g),
      fat_g: numOrNull(i.fat_g),
      fibre_g: numOrNull(i.fibre_g),
    })),
  };
}

type ItemFields = Pick<MealItem, "food_id" | "label" | "portion_id" | "quantity" | "confidence" | "is_user_edited">;

/**
 * Builds a stored item. Nutrition is always recalculated here from the trusted food reference —
 * numbers sent by the browser are ignored (GuardRails: deterministic nutrition).
 */
function calculatedItem(item: ItemFields, foods: Map<string, Food>) {
  const food = item.food_id ? foods.get(item.food_id) : undefined;
  if (item.food_id && !food) throw badRequest();
  const calc = calculateItem(food, item.portion_id, item.quantity);
  return {
    food_id: food?.id ?? null,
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

export async function listMeals(userId: string, from: Date, to: Date): Promise<Meal[]> {
  const rows = await db().meal.findMany({
    where: { user_id: userId, eaten_at: { gte: from, lt: to } },
    orderBy: { eaten_at: "asc" },
    include: itemsInclude,
  });
  return rows.map(toMeal);
}

export async function getMeal(userId: string, id: string): Promise<Meal | null> {
  const row = await db().meal.findFirst({ where: { id, user_id: userId }, include: itemsInclude });
  return row ? toMeal(row) : null;
}

export async function createMeal(userId: string, input: MealInput): Promise<Meal> {
  const foods = await foodsById();
  const row = await db().meal.create({
    data: {
      user_id: userId,
      photo_url: input.photo_url,
      meal_type: input.meal_type,
      eaten_at: new Date(input.eaten_at),
      status: input.status,
      items: { create: input.items.map((i, position) => ({ ...calculatedItem(i, foods), position })) },
    },
    include: itemsInclude,
  });
  return toMeal(row);
}

/**
 * Updates meal type and/or replaces the item list. Unchanged items keep their saved snapshot (Database.md rule 2);
 * new or edited items are recalculated (rule 3).
 */
export async function updateMeal(userId: string, id: string, patch: MealUpdate): Promise<Meal> {
  const existing = await getMeal(userId, id);
  if (!existing) throw notFound("This meal");
  const foods = patch.items ? await foodsById() : new Map<string, Food>();

  await db().$transaction(async (tx) => {
    if (patch.meal_type) await tx.meal.update({ where: { id }, data: { meal_type: patch.meal_type } });
    if (!patch.items) return;

    const before = new Map(existing.items.map((i) => [i.id, i]));
    const data = patch.items.map((item, position) => {
      const prev = before.get(item.id);
      const unchanged =
        prev &&
        prev.food_id === item.food_id &&
        prev.portion_id === item.portion_id &&
        prev.quantity === item.quantity &&
        prev.is_user_edited === item.is_user_edited;
      if (unchanged) {
        const { id: keepId, ...rest } = prev;
        return { ...rest, id: keepId, meal_id: id, position };
      }
      // Ids are only reused when they already belong to this meal; anything else gets a fresh id.
      return { ...calculatedItem(item, foods), id: prev ? prev.id : randomUUID(), meal_id: id, position };
    });

    await tx.mealItem.deleteMany({ where: { meal_id: id } });
    if (data.length) await tx.mealItem.createMany({ data });
  });

  return (await getMeal(userId, id))!;
}

/** Deleting a meal deletes its items (Database.md rule 7, via ON DELETE CASCADE). */
export async function deleteMeal(userId: string, id: string): Promise<void> {
  const { count } = await db().meal.deleteMany({ where: { id, user_id: userId } });
  if (count === 0) throw notFound("This meal");
}
