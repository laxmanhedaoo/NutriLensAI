import { Star } from "lucide-react";
import type { Nutrition, NutritionTargets } from "@/domain/types";
import { formatNumber, formatGrams } from "@/lib/format";

export const MACROS = [
  { key: "protein_g", target: "protein_g", label: "Protein", color: "var(--color-protein)" },
  { key: "carbs_g", target: "carbs_g", label: "Carbs", color: "var(--color-carbs)" },
  { key: "fat_g", target: "fat_g", label: "Fat", color: "var(--color-fat)" },
  { key: "fibre_g", target: "fibre_g", label: "Fibre", color: "var(--color-fibre)" },
] as const;

function CalorieRing({ calories, target }: { calories: number; target: number }) {
  const r = 48;
  const c = 2 * Math.PI * r;
  const pct = Math.min(calories / target, 1);
  const reached = calories >= target;
  const over = calories > target * 1.1;
  return (
    <div className="relative size-28 shrink-0" role="img" aria-label={`About ${formatNumber(calories)} of ${formatNumber(target)} kcal`}>
      <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90">
        <circle cx="56" cy="56" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10" />
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke={reached && !over ? "var(--color-turmeric)" : "var(--color-mint-strong)"}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        {reached && !over ? (
          <>
            <Star className="mx-auto size-5 text-turmeric" />
            <span className="text-[11px] text-white/70">Goal reached</span>
          </>
        ) : (
          <>
            <b className="tabular text-xl leading-6">{formatNumber(over ? calories - target : target - calories)}</b>
            <span className="text-[11px] text-white/70">{over ? "kcal over" : "kcal left"}</span>
          </>
        )}
      </div>
    </div>
  );
}

export function DailySummary({ totals, targets }: { totals: Nutrition; targets: NutritionTargets }) {
  return (
    <section aria-label="Daily summary" className="mx-4 mt-3 rounded-2xl bg-curry px-[18px] pt-[18px] pb-4 text-white">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold tracking-[0.08em] text-white/70 uppercase">Calories</div>
          <div className="tabular text-[40px] leading-[46px] font-bold tracking-tight">
            <span className="mr-0.5 text-[22px] font-semibold opacity-80">≈</span>
            {formatNumber(totals.calories)}
          </div>
          <div className="text-sm text-white/70">of {formatNumber(targets.calories)} kcal goal</div>
        </div>
        <CalorieRing calories={totals.calories} target={targets.calories} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-[18px] gap-y-3">
        {MACROS.map((m) => {
          const value = totals[m.key];
          const goal = targets[m.target];
          return (
            <div key={m.key}>
              <div className="mb-1.5 flex justify-between text-[13px]">
                <span>
                  <i className="mr-1.5 inline-block size-2 rounded-full align-[1px]" style={{ background: m.color }} />
                  {m.label}
                </span>
                <span className="tabular text-white/70">
                  {formatGrams(value)} / {goal} g
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-white/15"
                role="progressbar"
                aria-label={m.label}
                aria-valuenow={Math.round(value)}
                aria-valuemin={0}
                aria-valuemax={goal}
              >
                <i className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, (value / goal) * 100)}%`, background: m.color }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
