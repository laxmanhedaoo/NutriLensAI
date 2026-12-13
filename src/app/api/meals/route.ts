import { currentUserId } from "@/server/auth";
import { handle, parse, readJson } from "@/server/http";
import { createMeal, listMeals } from "@/server/repositories/meals";
import { CreateMealSchema, RangeSchema } from "@/server/validation";

export const dynamic = "force-dynamic";

/** GET /api/meals?from=&to= — the user's meals eaten in [from, to). */
export const GET = handle(async (req: Request) => {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const { from, to } = parse(RangeSchema, params);
  return listMeals(await currentUserId(), from, to);
});

/** POST /api/meals — save a reviewed meal. Nutrition is recalculated on the server. */
export const POST = handle(async (req: Request) =>
  createMeal(await currentUserId(), parse(CreateMealSchema, await readJson(req))),
);
