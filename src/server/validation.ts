import "server-only";
import { z } from "zod";
import { MealInputSchema } from "@/domain/schemas";

export const IdSchema = z.uuid();

/** Photos are either a bundled sample or a compressed image data URL (max ~2 MB of text). */
export const PhotoUrlSchema = z
  .string()
  .max(2_000_000)
  .refine((v) => /^\/samples\/[\w.-]+\.(jpe?g|png|webp)$/i.test(v) || /^data:image\/(jpeg|png|webp);base64,/.test(v));

export const CreateMealSchema = MealInputSchema.extend({ photo_url: PhotoUrlSchema });

const MAX_RANGE_MS = 62 * 24 * 60 * 60 * 1000;
export const RangeSchema = z
  .object({ from: z.iso.datetime(), to: z.iso.datetime() })
  .transform(({ from, to }) => ({ from: new Date(from), to: new Date(to) }))
  .refine(({ from, to }) => to > from && to.getTime() - from.getTime() <= MAX_RANGE_MS);
