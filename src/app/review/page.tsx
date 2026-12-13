"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { AppBar } from "@/components/AppBar";
import { EstimateNote } from "@/components/EstimateNote";
import { LoadState, Skeleton } from "@/components/LoadState";
import { MealItemsEditor } from "@/components/MealItemsEditor";
import { MealPhoto, type PhotoMarker } from "@/components/MealPhoto";
import { Button } from "@/components/ui/button";
import { calculateItem, needsCheck, sumNutrition } from "@/domain/calculator";
import { MEAL_TYPES } from "@/domain/schemas";
import { MEAL_LABELS } from "@/domain/portions";
import type { Draft, MealType } from "@/domain/types";
import { api, ApiError } from "@/lib/api/client";
import { useApp } from "@/lib/app-context";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { buildEditableItems, toMealItemInput } from "@/services/MealAnalysisService";

const STEPS = ["Finding dishes…", "Estimating portions…", "Calculating nutrition…"];
const MIN_ANALYSIS_MS = 2400;

export default function ReviewPage() {
  const router = useRouter();
  const { ready, draft, setDraft, foods, foodsById, mealsChanged } = useApp();
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const analysing = useRef<string | null>(null);
  /** Set when we clear the draft on purpose, so the "no draft" redirect doesn't race our own navigation. */
  const leaving = useRef(false);

  useEffect(() => {
    if (ready && !draft && !leaving.current) router.replace("/scan");
  }, [ready, draft, router]);

  // Run (mock) recognition once per draft.
  useEffect(() => {
    if (!ready || !draft || draft.phase !== "analysing" || analysing.current === draft.id) return;
    analysing.current = draft.id;
    setStep(0);
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), MIN_ANALYSIS_MS / STEPS.length);
    const minWait = new Promise((r) => setTimeout(r, MIN_ANALYSIS_MS));
    Promise.all([api.analyzeMeal({ sample_id: draft.sample_id, photo_data_url: draft.sample_id ? null : draft.photo_url }), minWait])
      .then(([result]) => {
        setDraft({ ...draft, phase: "ready", recognition: result.status, reason: result.reason, items: buildEditableItems(result, foodsById) });
      })
      .catch((e: unknown) => {
        toast.error(e instanceof ApiError ? e.message : "We couldn't analyse that photo. Please try again.");
        setDraft({ ...draft, phase: "ready", recognition: "unrecognized", items: [] });
      })
      .finally(() => clearInterval(timer));
    return () => clearInterval(timer);
  }, [ready, draft, foodsById, setDraft]);

  if (!ready || !draft) return <LoadState />;

  if (draft.phase === "analysing") {
    return (
      <>
        <AppBar
          title="Analysing your meal"
          backIcon="close"
          onBack={() => {
            setDraft(null);
            router.replace("/scan");
          }}
        />
        <main className="flex-1 px-4 pb-6">
          <MealPhoto src={draft.photo_url} alt="Your meal photo" blurred={draft.blurred} scanning />
          <ol className="mt-5 grid gap-3.5" aria-live="polite">
            {STEPS.map((s, i) => (
              <li key={s} className={cn("flex items-center gap-3 text-[15px]", i < step ? "text-foreground" : i === step ? "font-semibold" : "text-muted-foreground")}>
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", i < step ? "bg-mint text-fresh" : "bg-chapati")}>
                  {i < step ? <Check className="size-4" strokeWidth={3} /> : i === step ? <span className="size-[18px] animate-spin rounded-full border-[2.5px] border-mint border-t-fresh" /> : null}
                </span>
                {s}
              </li>
            ))}
          </ol>
          <div className="mt-[22px]">
            <Skeleton />
            <Skeleton />
          </div>
        </main>
      </>
    );
  }

  return renderReady(draft);

  /* A render helper, not a component, so React keeps sheet and input state between renders. */
  function renderReady(draft: Draft) {
    const update = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
    const known = draft.items.filter((i) => i.food_id);
    const unknownCount = draft.items.length - known.length;
    const total = sumNutrition(known.map((i) => calculateItem(foodsById.get(i.food_id as string), i.portion_id, i.quantity).nutrition));
    const unclear = draft.recognition === "unrecognized";

    const markers: PhotoMarker[] = draft.items
      .filter((i) => i.marker)
      .map((i) => ({
        ...(i.marker as NonNullable<typeof i.marker>),
        n: i.n,
        kind: !i.food_id ? "unknown" : needsCheck(i.confidence, i.is_user_edited) ? "check" : "ok",
        onClick: () => (i.food_id ? setEditing(i.uid) : undefined),
      }));

    const save = async () => {
      setSaving(true);
      try {
        const meal = await api.createMeal({
          photo_url: draft.photo_url,
          meal_type: draft.meal_type,
          eaten_at: new Date().toISOString(),
          status: "reviewed",
          items: draft.items.map((i) => toMealItemInput(i, foodsById)),
        });
        leaving.current = true;
        setDraft(null);
        mealsChanged();
        router.push("/");
        toast.success(`${MEAL_LABELS[meal.meal_type]} saved`, {
          action: {
            label: "Undo",
            onClick: () => {
              void api.deleteMeal(meal.id).then(mealsChanged);
            },
          },
        });
      } catch (e) {
        toast.error(e instanceof ApiError ? e.message : "We couldn't save this meal. Please try again.");
        setSaving(false);
      }
    };

    return (
      <>
        <AppBar title="Check your meal" onBack={() => router.push("/scan")} />
        <main className="flex-1 px-4 pb-6">
          <MealPhoto src={draft.photo_url} alt="Your meal photo" blurred={draft.blurred} markers={markers} />
          <div className="mt-[18px]">
            <MealItemsEditor
              items={draft.items}
              foods={foods}
              foodsById={foodsById}
              onChange={(items) => update({ items })}
              editingUid={editing}
              onEditingChange={setEditing}
              addLabel={draft.items.length === 0 ? "Add dishes manually" : "Add a missed item"}
              heading={
                draft.items.length > 0 && (
                  <div className="mb-2.5 flex items-baseline justify-between">
                    <h2 className="text-xl font-semibold">
                      {unclear ? "Dishes you added" : `We found ${known.length} dish${known.length === 1 ? "" : "es"}`}
                    </h2>
                    <span className="text-xs text-muted-foreground">Tap to change</span>
                  </div>
                )
              }
              emptyState={
                <div className="mb-3 rounded-xl bg-white px-[18px] py-[22px] text-center shadow-card">
                  <div className="mx-auto mb-2.5 grid size-[52px] place-items-center rounded-full bg-warning/12 text-warning-text">
                    <TriangleAlert className="size-[26px]" />
                  </div>
                  <h2 className="text-[17px] font-semibold">We couldn&apos;t recognise food in this photo</h2>
                  <p className="mt-1.5 mb-4 text-sm text-muted-foreground">
                    {draft.reason ?? "It may be blurry, too dark, or a dish we don't support yet."} We won&apos;t guess.
                  </p>
                  <Button variant="outline" className="w-full" onClick={() => router.push("/scan")}>
                    Retake photo
                  </Button>
                </div>
              }
            />
            <EstimateNote className="mt-3.5" />
          </div>
        </main>
        <div className="sticky bottom-0 z-10 bg-white px-4 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))] shadow-nav">
          <div className="mb-2.5 flex items-center justify-between">
            <select
              aria-label="Meal"
              value={draft.meal_type}
              onChange={(e) => update({ meal_type: e.target.value as MealType })}
              className="h-10 appearance-none rounded-full border border-border bg-cool bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2216%22%20height=%2216%22%20viewBox=%220%200%2024%2024%22%20fill=%22none%22%20stroke=%22%23555%22%20stroke-width=%222.5%22%20stroke-linecap=%22round%22%3E%3Cpath%20d=%22m6%209%206%206%206-6%22/%3E%3C/svg%3E')] bg-[position:right_12px_center] bg-no-repeat pr-9 pl-3.5 text-sm font-semibold"
            >
              {MEAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {MEAL_LABELS[t]}
                </option>
              ))}
            </select>
            <div className="text-[15px] text-muted-foreground">
              ≈ <b className="tabular text-[22px] text-foreground">{formatNumber(total.calories)}</b> kcal
            </div>
          </div>
          {unknownCount > 0 && known.length > 0 && (
            <p className="-mt-0.5 mb-2.5 flex items-center gap-1.5 text-[13px] text-warning-text">
              <TriangleAlert className="size-[15px]" /> {unknownCount} unrecognised item{unknownCount > 1 ? "s" : ""} won&apos;t be counted
            </p>
          )}
          <Button className="w-full" onClick={save} disabled={saving || known.length === 0}>
            Save to {MEAL_LABELS[draft.meal_type].toLowerCase()}
          </Button>
        </div>
      </>
    );
  }
}
