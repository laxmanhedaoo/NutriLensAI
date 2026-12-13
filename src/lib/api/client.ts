import type { z } from "zod";
import {
  AnalyzeMealRequestSchema,
  FoodListSchema,
  MealInputSchema,
  MealListSchema,
  MealSchema,
  MealUpdateSchema,
  RecognitionResultSchema,
  SampleListSchema,
  TargetsConfigSchema,
  UserSchema,
  UserUpdateSchema,
} from "@/domain/schemas";
import type {
  AnalyzeMealRequest,
  Food,
  Meal,
  MealInput,
  MealUpdate,
  RecognitionResult,
  Sample,
  TargetsConfig,
  User,
  UserUpdate,
} from "@/domain/types";

/**
 * NutriLens data client — the only place the UI talks to data.
 *
 *   getFoods        GET    /api/foods            (database)
 *   analyzeMeal     POST   /api/analyze-meal     (mock until Sprint 3)
 *   listMeals       GET    /api/meals?from=&to=  (database)
 *   getMeal         GET    /api/meals/:id        (database)
 *   createMeal      POST   /api/meals            (database)
 *   updateMeal      PATCH  /api/meals/:id        (database)
 *   deleteMeal      DELETE /api/meals/:id        (database)
 *   getProfile      GET    /api/me               (database)
 *   updateProfile   PATCH  /api/me               (database)
 *   getSamples      static JSON  /data/samples.json  (demo content)
 *   getTargets      static JSON  /data/targets.json  (configuration)
 */

const DATA_BASE_URL = process.env.NEXT_PUBLIC_DATA_BASE_URL ?? "/data";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

/** User-safe error. Never carries stack traces or provider details (GuardRails). */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
  }
}

async function request<T>(url: string, schema: z.ZodType<T> | null, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      cache: "no-store",
      ...init,
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    });
  } catch {
    throw new ApiError("We couldn't connect. Check your internet and try again.");
  }
  if (!res.ok) {
    // The server only sends user-safe messages in { error }.
    const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
    const message = typeof body?.error === "string" ? body.error : "Something went wrong. Please try again.";
    throw new ApiError(message, res.status);
  }
  if (!schema) return undefined as T;
  const parsed = schema.safeParse(await res.json());
  if (!parsed.success) {
    console.error(`Invalid data from ${url}`, parsed.error.issues);
    throw new ApiError("We received data we couldn't read. Please try again later.");
  }
  return parsed.data;
}

const getJson = <T>(file: string, schema: z.ZodType<T>) => request(`${DATA_BASE_URL}/${file}`, schema);
const call = <T>(path: string, schema: z.ZodType<T> | null, method = "GET", body?: unknown) =>
  request(`${API_BASE_URL}${path}`, schema, { method, body: body === undefined ? undefined : JSON.stringify(body) });

function validate<T>(schema: z.ZodType<T>, payload: unknown): T {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    console.error("Invalid request payload", parsed.error.issues);
    throw new ApiError("Some details look wrong. Please check and try again.");
  }
  return parsed.data;
}

let foodsRequest: Promise<Food[]> | null = null;

export const api = {
  getFoods(): Promise<Food[]> {
    foodsRequest ??= call("/foods", FoodListSchema).catch((e) => {
      foodsRequest = null;
      throw e;
    });
    return foodsRequest;
  },

  getSamples(): Promise<Sample[]> {
    return getJson("samples.json", SampleListSchema);
  },

  getTargets(): Promise<TargetsConfig> {
    return getJson("targets.json", TargetsConfigSchema);
  },

  analyzeMeal(req: AnalyzeMealRequest): Promise<RecognitionResult> {
    return call("/analyze-meal", RecognitionResultSchema, "POST", validate(AnalyzeMealRequestSchema, req));
  },

  listMeals(range: { from: string; to: string }): Promise<Meal[]> {
    const q = new URLSearchParams(range).toString();
    return call(`/meals?${q}`, MealListSchema);
  },

  async getMeal(id: string): Promise<Meal | null> {
    try {
      return await call(`/meals/${encodeURIComponent(id)}`, MealSchema);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  },

  createMeal(input: MealInput): Promise<Meal> {
    return call("/meals", MealSchema, "POST", validate(MealInputSchema, input));
  },

  updateMeal(id: string, update: MealUpdate): Promise<Meal> {
    return call(`/meals/${encodeURIComponent(id)}`, MealSchema, "PATCH", validate(MealUpdateSchema, update));
  },

  /** Deleting a meal deletes its items (Database.md rule 7). */
  deleteMeal(id: string): Promise<void> {
    return call(`/meals/${encodeURIComponent(id)}`, null, "DELETE");
  },

  getProfile(): Promise<User> {
    return call("/me", UserSchema);
  },

  updateProfile(update: UserUpdate): Promise<User> {
    return call("/me", UserSchema, "PATCH", validate(UserUpdateSchema, update));
  },
};
