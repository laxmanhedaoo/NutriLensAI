/* eslint-disable @next/next/no-img-element -- meal photos are data URLs or local samples. */
import Link from "next/link";
import type { Meal } from "@/domain/types";
import { formatTime, mealNutrition } from "@/services/DailyLogService";
import { formatNumber } from "@/lib/format";

export function MealCard({ meal }: { meal: Meal }) {
  const n = mealNutrition(meal);
  const names = meal.items.filter((i) => i.food_id).map((i) => i.label).join(", ") || "No dishes yet";
  const unknown = meal.items.filter((i) => !i.food_id).length;
  const parts = [
    [n.protein_g * 4, "var(--color-protein)"],
    [n.carbs_g * 4, "var(--color-carbs)"],
    [n.fat_g * 9, "var(--color-fat)"],
    [n.fibre_g * 2, "var(--color-fibre)"],
  ] as const;
  const total = parts.reduce((a, [v]) => a + v, 0) || 1;

  return (
    <Link href={`/meals/${meal.id}`} className="mb-2 flex items-center gap-3 rounded-xl bg-white p-3 shadow-card transition-transform active:scale-[0.99]">
      <img src={meal.photo_url} alt="" className="size-16 shrink-0 rounded-lg bg-chapati object-cover" />
      <div className="min-w-0 flex-1">
        <div className="line-clamp-2 text-[15px] leading-5 font-semibold">{names}</div>
        <div className="mt-0.5 text-xs text-muted-foreground">
          {formatTime(meal.eaten_at)}
          {unknown > 0 && ` · ${unknown} not recognised`}
        </div>
        <div className="mt-2 flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-chapati" aria-hidden="true">
          {parts.map(([v, c], i) => (
            <i key={i} className="block h-full" style={{ width: `${(v / total) * 100}%`, background: c }} />
          ))}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <b className="tabular block text-lg">≈ {formatNumber(n.calories)}</b>
        <span className="text-xs text-muted-foreground">kcal</span>
      </div>
    </Link>
  );
}
