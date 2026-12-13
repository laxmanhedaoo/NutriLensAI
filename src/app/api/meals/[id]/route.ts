import { MealUpdateSchema } from "@/domain/schemas";
import { currentUserId } from "@/server/auth";
import { handle, notFound, parse, readJson } from "@/server/http";
import { deleteMeal, getMeal, updateMeal } from "@/server/repositories/meals";
import { IdSchema } from "@/server/validation";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** Malformed ids are reported as "not found", the same as another user's meal. */
async function mealId(ctx: Ctx): Promise<string> {
  const parsed = IdSchema.safeParse((await ctx.params).id);
  if (!parsed.success) throw notFound("This meal");
  return parsed.data;
}

/** GET /api/meals/:id */
export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const meal = await getMeal(await currentUserId(), await mealId(ctx));
  if (!meal) throw notFound("This meal");
  return meal;
});

/** PATCH /api/meals/:id — change meal type and/or items. Edited items are recalculated. */
export const PATCH = handle(async (req: Request, ctx: Ctx) =>
  updateMeal(await currentUserId(), await mealId(ctx), parse(MealUpdateSchema, await readJson(req))),
);

/** DELETE /api/meals/:id — removes the meal and its items. */
export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  await deleteMeal(await currentUserId(), await mealId(ctx));
});
