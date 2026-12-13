import type { ACTIVITY_LEVELS, FOOD_PREFERENCES, GOALS, REGIONS } from "@/domain/schemas";

/** Display labels for the profile enums (values match Database.md). */
export const FOOD_PREFERENCE_OPTIONS: ReadonlyArray<readonly [(typeof FOOD_PREFERENCES)[number], string]> = [
  ["veg", "Vegetarian"],
  ["eggetarian", "Eggetarian"],
  ["non-veg", "Non-vegetarian"],
  ["vegan", "Vegan"],
  ["jain", "Jain"],
];

export const GOAL_OPTIONS: ReadonlyArray<readonly [(typeof GOALS)[number], string]> = [
  ["lose", "Lose weight"],
  ["maintain", "Stay the same"],
  ["gain", "Gain weight"],
];

export const REGION_OPTIONS: ReadonlyArray<readonly [(typeof REGIONS)[number], string]> = [
  ["north", "North"],
  ["south", "South"],
  ["east", "East"],
  ["west", "West"],
  ["mixed", "Mixed"],
];

export const ACTIVITY_OPTIONS: ReadonlyArray<readonly [(typeof ACTIVITY_LEVELS)[number], string]> = [
  ["light", "Light"],
  ["moderate", "Moderate"],
  ["active", "Active"],
];
