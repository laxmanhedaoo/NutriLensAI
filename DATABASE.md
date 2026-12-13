# Database.md — NutriLens AI (Level 1)

High-level data model for the MVP. Keep it minimal; extend only when `Product.md` requires it.

## Entities

### User
Account and optional personal preferences.

| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| name | text | |
| email | text | unique |
| food_preference | text | optional (veg, non-veg, eggetarian, etc.) |
| home_region | text | optional |
| age | int | optional |
| height_cm | numeric | optional |
| weight_kg | numeric | optional |
| activity_level | text | optional |
| goal | text | optional |
| created_at | timestamp | |

### Food
Reference list of supported Indian dishes. Nutrition values must come from a trusted food reference, never from AI.

| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| name | text | unique |
| aliases | text[] | other names (e.g. chapati for roti) |
| region | text | optional |
| calories_per_100g | numeric | kcal |
| protein_per_100g | numeric | g |
| carbs_per_100g | numeric | g |
| fat_per_100g | numeric | g |
| fibre_per_100g | numeric | g |
| data_source | text | required; reference the values came from |

### FoodPortion
Familiar measures for a food.

| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| food_id | uuid | FK → Food |
| unit | text | roti, katori, piece, glass, etc. |
| grams_per_unit | numeric | approximate weight of one unit |

### Meal
One uploaded meal photo at a point in time.

| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK → User |
| photo_url | text | |
| meal_type | text | breakfast, lunch, dinner, snack |
| eaten_at | timestamp | used for daily summary |
| status | text | pending, reviewed |
| created_at | timestamp | |

### MealItem
One food on a meal, including user corrections and a nutrition snapshot.

| Field | Type | Notes |
|---|---|---|
| id | uuid | PK |
| meal_id | uuid | FK → Meal |
| food_id | uuid | FK → Food; null if unrecognised |
| label | text | display name; used when food_id is null |
| portion_id | uuid | FK → FoodPortion; nullable |
| quantity | numeric | number of units |
| estimated_grams | numeric | |
| confidence | numeric | 0–1, from recognition; null if user-added |
| is_user_edited | boolean | true if user changed or added it |
| calories | numeric | snapshot |
| protein_g | numeric | snapshot |
| carbs_g | numeric | snapshot |
| fat_g | numeric | snapshot |
| fibre_g | numeric | snapshot |

## Relationships

- User 1 → N Meal
- Meal 1 → N MealItem
- Food 1 → N FoodPortion
- Food 1 → N MealItem
- FoodPortion 1 → N MealItem

## Rules

1. **Trusted nutrition only.** Nutrition values are calculated from `Food` × `estimated_grams`. AI only identifies the food and estimates the portion.
2. **Snapshot on save.** `MealItem` stores its calculated nutrition at save time. Later changes to `Food` do not change past meals.
3. **Recalculate on edit.** When a user changes the food, portion or quantity, recalculate the snapshot and set `is_user_edited = true`.
4. **Unrecognised food.** Store with `food_id = null`, a `label`, and null nutrition. Never guess values.
5. **Daily summary is derived.** Sum `MealItem` nutrition by user and date of `Meal.eaten_at`. No summary table.
6. **Estimates only.** All portion and nutrition values are approximate; the UI must say so.
7. **Deletes.** Deleting a Meal deletes its MealItems.

## Open Decisions

- Food reference dataset for `data_source` (e.g. IFCT 2017) — to be confirmed.
- Profile fields kept on `User`; split into `UserProfile` only if needed later.
