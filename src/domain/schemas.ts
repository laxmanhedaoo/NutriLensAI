import { z } from "zod";

/* Enums shared by the UI, the mock data layer and (later) the REST API. */
export const MEAL_TYPES = ["breakfast", "lunch", "snack", "dinner"] as const;
export const MEAL_STATUSES = ["pending", "reviewed"] as const;
export const FOOD_PREFERENCES = ["veg", "eggetarian", "non-veg", "vegan", "jain"] as const;
export const REGIONS = ["north", "south", "east", "west", "mixed"] as const;
export const ACTIVITY_LEVELS = ["light", "moderate", "active"] as const;
export const GOALS = ["lose", "maintain", "gain"] as const;

export const MealTypeSchema = z.enum(MEAL_TYPES);

/* Food reference (Database.md → Food, FoodPortion). */
export const FoodPortionSchema = z.object({
  id: z.string().min(1),
  food_id: z.string().min(1),
  unit: z.string().min(1),
  grams_per_unit: z.number().positive(),
});

export const FoodSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  aliases: z.array(z.string()),
  region: z.string().nullable(),
  calories_per_100g: z.number().nonnegative(),
  protein_per_100g: z.number().nonnegative(),
  carbs_per_100g: z.number().nonnegative(),
  fat_per_100g: z.number().nonnegative(),
  fibre_per_100g: z.number().nonnegative(),
  data_source: z.string().min(1),
  portions: z.array(FoodPortionSchema).min(1),
});
export const FoodListSchema = z.array(FoodSchema);

/* Meals (Database.md → Meal, MealItem). Nutrition fields are a snapshot taken at save time. */
const nutrient = z.number().nonnegative().nullable();

export const MealItemSchema = z.object({
  id: z.string().min(1),
  meal_id: z.string().min(1),
  food_id: z.string().nullable(),
  label: z.string().min(1),
  portion_id: z.string().nullable(),
  quantity: z.number().positive().max(20),
  estimated_grams: z.number().nonnegative().nullable(),
  confidence: z.number().min(0).max(1).nullable(),
  is_user_edited: z.boolean(),
  calories: nutrient,
  protein_g: nutrient,
  carbs_g: nutrient,
  fat_g: nutrient,
  fibre_g: nutrient,
});

export const MealSchema = z.object({
  id: z.string().min(1),
  user_id: z.string().min(1),
  photo_url: z.string().min(1),
  meal_type: MealTypeSchema,
  eaten_at: z.iso.datetime(),
  status: z.enum(MEAL_STATUSES),
  created_at: z.iso.datetime(),
  items: z.array(MealItemSchema),
});
export const MealListSchema = z.array(MealSchema);

/* Payloads the client sends. The server (or mock) assigns ids and the owner. */
export const MealItemInputSchema = MealItemSchema.omit({ id: true, meal_id: true });
export const MealInputSchema = MealSchema.omit({ id: true, user_id: true, created_at: true, items: true }).extend({
  items: z.array(MealItemInputSchema),
});
export const MealUpdateSchema = z.object({
  meal_type: MealTypeSchema.optional(),
  items: z.array(MealItemSchema).optional(),
});

/* User (Database.md → User). Personal fields are optional. */
export const UserSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  email: z.string(),
  food_preference: z.enum(FOOD_PREFERENCES).nullable(),
  home_region: z.enum(REGIONS).nullable(),
  age: z.number().int().min(10).max(120).nullable(),
  height_cm: z.number().min(80).max(250).nullable(),
  weight_kg: z.number().min(20).max(300).nullable(),
  activity_level: z.enum(ACTIVITY_LEVELS).nullable(),
  goal: z.enum(GOALS).nullable(),
  created_at: z.string(),
});
export const UserUpdateSchema = UserSchema.pick({
  food_preference: true,
  home_region: true,
  age: true,
  height_cm: true,
  weight_kg: true,
  activity_level: true,
  goal: true,
}).partial();

/* Food recognition output. The vision model returns dishes, portions and confidence only — never nutrition. */
export const MarkerSchema = z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) });
export const RecognizedItemSchema = z.object({
  food_id: z.string().nullable(),
  label: z.string().nullable(),
  portion_unit: z.string().nullable(),
  quantity: z.number().positive().max(20),
  confidence: z.number().min(0).max(1),
  marker: MarkerSchema.nullable(),
});
export const RecognitionResultSchema = z.object({
  status: z.enum(["recognized", "unrecognized"]),
  reason: z.string().optional(),
  items: z.array(RecognizedItemSchema),
});
export const RecognitionMapSchema = z.record(z.string(), RecognitionResultSchema);
export const AnalyzeMealRequestSchema = z.object({
  sample_id: z.string().min(1).nullable(),
  photo_data_url: z.string().startsWith("data:image/").nullable(),
});

/* Demo sample photos. */
export const SampleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string(),
  photo_url: z.string().min(1),
  blurred: z.boolean(),
});
export const SampleListSchema = z.array(SampleSchema);

/* Daily targets per goal. */
export const NutritionTargetsSchema = z.object({
  calories: z.number().positive(),
  protein_g: z.number().positive(),
  carbs_g: z.number().positive(),
  fat_g: z.number().positive(),
  fibre_g: z.number().positive(),
});
export const TargetsConfigSchema = z.object({
  disclaimer: z.string(),
  by_goal: z.object({ lose: NutritionTargetsSchema, maintain: NutritionTargetsSchema, gain: NutritionTargetsSchema }),
  default_goal: z.enum(GOALS),
});

/* Photo upload rules (GuardRails: validate real file type, MIME type and size). */
export const PHOTO_RULES = {
  maxBytes: 10 * 1024 * 1024,
  mimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
} as const;
