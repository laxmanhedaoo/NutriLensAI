import type { Nutrition } from "@/domain/types";
import { formatGrams, formatNumber } from "@/lib/format";

export function NutritionTable({ totals, sources }: { totals: Nutrition; sources: string[] }) {
  const rows = [
    ["Calories", `≈ ${formatNumber(totals.calories)} kcal`, null],
    ["Protein", `≈ ${formatGrams(totals.protein_g)} g`, "var(--color-protein)"],
    ["Carbohydrates", `≈ ${formatGrams(totals.carbs_g)} g`, "var(--color-carbs)"],
    ["Fat", `≈ ${formatGrams(totals.fat_g)} g`, "var(--color-fat)"],
    ["Fibre", `≈ ${formatGrams(totals.fibre_g)} g`, "var(--color-fibre)"],
  ] as const;
  return (
    <div className="rounded-xl bg-white px-4 pt-1.5 pb-3 shadow-card">
      {rows.map(([label, value, color]) => (
        <div key={label} className="flex min-h-11 items-center justify-between border-b border-hair text-[15px] last-of-type:border-b-0">
          <span>
            {color && <i className="mr-1.5 inline-block size-2 rounded-full align-[1px]" style={{ background: color }} />}
            {label}
          </span>
          <b className="tabular">{value}</b>
        </div>
      ))}
      {sources.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Estimates · Source: {sources.join("; ")}</p>}
    </div>
  );
}
