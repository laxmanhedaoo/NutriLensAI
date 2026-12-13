import type { z } from "zod";
import type {
  AnalyzeMealRequestSchema,
  FoodPortionSchema,
  FoodSchema,
  MarkerSchema,
  MealInputSchema,
  MealItemInputSchema,
  MealItemSchema,
  MealSchema,
  MealUpdateSchema,
  MEAL_TYPES,
  NutritionTargetsSchema,
  RecognitionResultSchema,
  SampleSchema,
  TargetsConfigSchema,
  UserSchema,
  UserUpdateSchema,
} from "./schemas";

export type Food = z.infer<typeof FoodSchema>;
export type FoodPortion = z.infer<typeof FoodPortionSchema>;
export type Meal = z.infer<typeof MealSchema>;
export type MealItem = z.infer<typeof MealItemSchema>;
export type MealInput = z.infer<typeof MealInputSchema>;
export type MealItemInput = z.infer<typeof MealItemInputSchema>;
export type MealUpdate = z.infer<typeof MealUpdateSchema>;
export type MealType = (typeof MEAL_TYPES)[number];
export type User = z.infer<typeof UserSchema>;
export type UserUpdate = z.infer<typeof UserUpdateSchema>;
export type Marker = z.infer<typeof MarkerSchema>;
export type RecognitionResult = z.infer<typeof RecognitionResultSchema>;
export type AnalyzeMealRequest = z.infer<typeof AnalyzeMealRequestSchema>;
export type Sample = z.infer<typeof SampleSchema>;
export type NutritionTargets = z.infer<typeof NutritionTargetsSchema>;
export type TargetsConfig = z.infer<typeof TargetsConfigSchema>;

export type Nutrition = {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fibre_g: number;
};

/** An item while the user reviews it, before or after saving. */
export type EditableItem = {
  uid: string;
  n: number;
  food_id: string | null;
  label: string;
  portion_id: string | null;
  quantity: number;
  confidence: number | null;
  is_user_edited: boolean;
  marker: Marker | null;
};

/** A meal being scanned and reviewed, not saved yet. */
export type Draft = {
  id: string;
  photo_url: string;
  blurred: boolean;
  sample_id: string | null;
  meal_type: MealType;
  phase: "analysing" | "ready";
  recognition: "recognized" | "unrecognized" | null;
  reason?: string;
  items: EditableItem[];
};
