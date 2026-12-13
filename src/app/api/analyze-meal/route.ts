import { readFile } from "node:fs/promises";
import path from "node:path";
import { AnalyzeMealRequestSchema, RecognitionMapSchema } from "@/domain/schemas";
import type { RecognitionResult } from "@/domain/types";
import { foodIdFromSlug } from "@/lib/ids";
import { handle, parse, readJson } from "@/server/http";

export const dynamic = "force-dynamic";

/**
 * POST /api/analyze-meal — TEMPORARY MOCK (Sprint 2).
 * Sample photos return prepared results from recognitions.json; any other photo is "unrecognized".
 * Sprint 3 replaces the body with the FoodRecognitionProvider chosen by the AI provider factory.
 */
export const POST = handle(async (req: Request): Promise<RecognitionResult> => {
  const request = parse(AnalyzeMealRequestSchema, await readJson(req));
  if (request.sample_id) {
    const file = path.join(process.cwd(), "public/data/recognitions.json");
    const map = RecognitionMapSchema.parse(JSON.parse(await readFile(file, "utf8")));
    const result = map[request.sample_id];
    if (result) {
      // Prepared results use food slugs; the database uses ids derived from them.
      return { ...result, items: result.items.map((i) => ({ ...i, food_id: i.food_id ? foodIdFromSlug(i.food_id) : null })) };
    }
  }
  return {
    status: "unrecognized",
    reason: "Food recognition for your own photos isn't connected yet in this demo. Add the dishes yourself.",
    items: [],
  };
});
