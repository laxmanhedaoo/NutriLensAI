"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppBar } from "@/components/AppBar";
import { LoadState } from "@/components/LoadState";
import { MealItemsEditor } from "@/components/MealItemsEditor";
import { MealPhoto } from "@/components/MealPhoto";
import { NutritionTable } from "@/components/NutritionTable";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { MEAL_LABELS } from "@/domain/portions";
import { MealItemInputSchema } from "@/domain/schemas";
import type { EditableItem, Meal, MealInput } from "@/domain/types";
import { api, ApiError } from "@/lib/api/client";
import { useApp } from "@/lib/app-context";
import { formatTime, mealNutrition } from "@/services/DailyLogService";
import { applyEditsToMealItems, mealItemToEditable } from "@/services/MealAnalysisService";

const errorMessage = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

export default function MealDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { ready, foods, foodsById, mealsChanged } = useApp();
  const [meal, setMeal] = useState<Meal | null | undefined>(undefined);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    api
      .getMeal(id)
      .then(setMeal)
      .catch(() => setMeal(null));
  }, [id]);

  const editable = useMemo<EditableItem[]>(() => (meal ? meal.items.map((it, i) => mealItemToEditable(it, i + 1)) : []), [meal]);

  if (!ready || meal === undefined) return <LoadState />;

  if (meal === null) {
    return (
      <>
        <AppBar title="Meal" onBack={() => router.push("/")} />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <p className="font-semibold">This meal isn&apos;t available.</p>
          <Button onClick={() => router.push("/")}>Back to today</Button>
        </main>
      </>
    );
  }

  const saveItems = async (items: EditableItem[]) => {
    try {
      const next = await api.updateMeal(meal.id, { items: applyEditsToMealItems(meal.id, meal.items, items, foodsById) });
      setMeal(next);
      mealsChanged();
    } catch (e) {
      toast.error(errorMessage(e, "We couldn't update this meal. Please try again."));
    }
  };

  const remove = async () => {
    setConfirmDelete(false);
    try {
      await api.deleteMeal(meal.id);
      mealsChanged();
      router.push("/");
      const restore: MealInput = {
        photo_url: meal.photo_url,
        meal_type: meal.meal_type,
        eaten_at: meal.eaten_at,
        status: meal.status,
        items: meal.items.map((it) => MealItemInputSchema.parse(it)),
      };
      toast("Meal deleted", {
        action: {
          label: "Undo",
          onClick: () => {
            void api
              .createMeal(restore)
              .then(mealsChanged)
              .catch((e: unknown) => toast.error(errorMessage(e, "We couldn't restore the meal.")));
          },
        },
      });
    } catch (e) {
      toast.error(errorMessage(e, "We couldn't delete this meal. Please try again."));
    }
  };

  const known = meal.items.filter((i) => i.food_id);
  const sources = [...new Set(known.map((i) => foodsById.get(i.food_id as string)?.data_source).filter((s): s is string => !!s))];

  return (
    <>
      <AppBar
        onBack={() => router.push("/")}
        title={
          <>
            {MEAL_LABELS[meal.meal_type]} <span className="font-normal text-muted-foreground">· {formatTime(meal.eaten_at)}</span>
          </>
        }
      />
      <main className="flex-1 px-4 pb-6">
        <MealPhoto src={meal.photo_url} alt={`Photo of your ${MEAL_LABELS[meal.meal_type].toLowerCase()}`} />
        <div className="mt-[18px]">
          <MealItemsEditor
            items={editable}
            foods={foods}
            foodsById={foodsById}
            onChange={saveItems}
            heading={
              <div className="mb-2.5 flex items-baseline justify-between">
                <h2 className="text-xl font-semibold">
                  {known.length} dish{known.length === 1 ? "" : "es"}
                </h2>
                <span className="text-xs text-muted-foreground">Tap to change</span>
              </div>
            }
            emptyState={<p className="mb-2 text-sm text-muted-foreground">No dishes in this meal.</p>}
            showChecks={false}
          />
        </div>
        <h2 className="mt-6 mb-2.5 text-[17px] font-semibold">Nutrition</h2>
        <NutritionTable totals={mealNutrition(meal)} sources={sources} />
        <Button variant="destructive" className="mt-4 w-full" onClick={() => setConfirmDelete(true)}>
          <Trash2 /> Delete meal
        </Button>
      </main>

      <Sheet open={confirmDelete} onOpenChange={setConfirmDelete}>
        <SheetContent side="bottom" showCloseButton={false} className="mx-auto max-w-md gap-0 rounded-t-2xl px-4 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))]">
          <div className="mx-auto mb-3 h-[5px] w-10 rounded-full bg-[#d9d4ca]" />
          <SheetTitle className="text-[17px] font-semibold">Delete this meal?</SheetTitle>
          <SheetDescription className="mt-1.5">It will be removed from your day and your totals.</SheetDescription>
          <div className="mt-[18px] flex gap-2.5">
            <Button variant="ghost" className="flex-1" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button variant="destructive-outline" className="flex-1" onClick={remove}>
              Delete
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
