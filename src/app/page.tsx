"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Lightbulb, Plus, Star } from "lucide-react";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";
import { DailySummary } from "@/components/DailySummary";
import { EstimateNote } from "@/components/EstimateNote";
import { LoadState, Skeleton } from "@/components/LoadState";
import { MealCard } from "@/components/MealCard";
import { Button } from "@/components/ui/button";
import { MEAL_TYPES } from "@/domain/schemas";
import { MEAL_LABELS } from "@/domain/portions";
import type { Meal } from "@/domain/types";
import { api, ApiError } from "@/lib/api/client";
import { useApp } from "@/lib/app-context";
import { dayRange, dayTitle, groupByMealType, summarizeDay } from "@/services/DailyLogService";

const OLDEST_DAY = -6;

export default function TodayPage() {
  const router = useRouter();
  const { ready, onboarded, targets, mealsVersion } = useApp();
  const [offset, setOffset] = useState(0);
  const [meals, setMeals] = useState<Meal[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ready && !onboarded) router.replace("/welcome");
  }, [ready, onboarded, router]);

  useEffect(() => {
    let cancelled = false;
    setMeals(null);
    const { from, to } = dayRange(offset);
    api
      .listMeals({ from, to })
      .then((m) => !cancelled && (setMeals(m), setError(null)))
      .catch((e: unknown) => !cancelled && setError(e instanceof ApiError ? e.message : "Couldn't load your meals."));
    return () => {
      cancelled = true;
    };
  }, [offset, mealsVersion]);

  if (!ready || !targets || !onboarded) return <LoadState />;

  const day = dayTitle(offset);
  const isToday = offset === 0;
  const totals = summarizeDay(meals ?? []);
  const groups = groupByMealType(meals ?? []);
  const proteinReached = totals.protein_g >= targets.protein_g;
  const lowProtein = isToday && !proteinReached && totals.calories > targets.calories * 0.45 && totals.protein_g < targets.protein_g * 0.5;

  return (
    <>
      <AppBar brand />
      <div className="flex items-center justify-between px-2">
        <Button variant="ghost" size="icon" className="text-foreground" onClick={() => setOffset((o) => o - 1)} disabled={offset <= OLDEST_DAY} aria-label="Previous day">
          <ChevronLeft className="size-[22px]" />
        </Button>
        <div className="text-center">
          <b className="block text-[17px]">{day.title}</b>
          <span className="text-[13px] text-muted-foreground">{day.date}</span>
        </div>
        <Button variant="ghost" size="icon" className="text-foreground" onClick={() => setOffset((o) => o + 1)} disabled={isToday} aria-label="Next day">
          <ChevronRight className="size-[22px]" />
        </Button>
      </div>

      <DailySummary totals={totals} targets={targets} />

      {proteinReached && (
        <div className="mx-4 mt-3 flex items-center gap-3 rounded-xl border border-turmeric-light bg-turmeric-lightest px-4 py-3.5">
          <Star className="size-[22px] shrink-0 text-turmeric" />
          <div>
            <b>Protein goal reached{isToday ? " today" : ""}.</b>
            <div className="text-sm text-muted-foreground">Nicely balanced.</div>
          </div>
        </div>
      )}
      {lowProtein && (
        <div className="mx-4 mt-3 flex items-start gap-3 rounded-xl bg-white px-4 py-3.5 shadow-card">
          <Lightbulb className="mt-0.5 size-5 shrink-0 text-fresh" />
          <div className="text-sm">
            <b>Add some protein later?</b>
            <div className="text-muted-foreground">Dal, curd, paneer, chana or eggs can help.</div>
          </div>
        </div>
      )}

      <main className="mt-6 flex-1 px-4 pb-6">
        {error && <p className="mb-4 rounded-xl bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        {meals === null && !error ? (
          <>
            <Skeleton />
            <Skeleton />
          </>
        ) : (
          MEAL_TYPES.map((type) => (
            <section key={type} className="mb-[18px]" aria-label={MEAL_LABELS[type]}>
              <h2 className="mb-2 ml-0.5 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">{MEAL_LABELS[type]}</h2>
              {groups[type].map((m) => (
                <MealCard key={m.id} meal={m} />
              ))}
              {groups[type].length === 0 &&
                (isToday ? (
                  <Link
                    href={`/scan?meal=${type}`}
                    className="flex min-h-[52px] w-full items-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-[#cfc8b8] px-3.5 py-3 text-[15px] font-semibold text-muted-foreground"
                  >
                    <span className="grid size-7 place-items-center rounded-full bg-mint text-fresh">
                      <Plus className="size-4" strokeWidth={2.5} />
                    </span>
                    Add {MEAL_LABELS[type].toLowerCase()}
                  </Link>
                ) : (
                  <p className="px-0.5 py-1 text-sm text-muted-foreground">Not logged</p>
                ))}
            </section>
          ))
        )}
        <EstimateNote />
      </main>
      <BottomNav />
    </>
  );
}
