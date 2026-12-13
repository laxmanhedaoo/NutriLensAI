"use client";

/* eslint-disable @next/next/no-img-element -- local sample photos. */
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Camera, Scan, Sun } from "lucide-react";
import { AppBar } from "@/components/AppBar";
import { CameraCapture } from "@/components/CameraCapture";
import { ChoiceChips } from "@/components/ChoiceChips";
import { LoadState } from "@/components/LoadState";
import { MEAL_TYPES, MealTypeSchema } from "@/domain/schemas";
import { defaultMealType, MEAL_LABELS } from "@/domain/portions";
import type { MealType } from "@/domain/types";
import { useApp } from "@/lib/app-context";
import { cn } from "@/lib/utils";

const MEAL_OPTIONS = MEAL_TYPES.map((t) => [t, MEAL_LABELS[t]] as const);

function ScanScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const { ready, samples, setDraft } = useApp();
  const fromLink = MealTypeSchema.safeParse(params.get("meal"));
  const [mealType, setMealType] = useState<MealType>(fromLink.success ? fromLink.data : defaultMealType());

  if (!ready) return <LoadState />;

  const start = (photo_url: string, sample_id: string | null, blurred = false) => {
    setDraft({ id: crypto.randomUUID(), photo_url, blurred, sample_id, meal_type: mealType, phase: "analysing", recognition: null, items: [] });
    router.push("/review");
  };

  return (
    <>
      <AppBar title="Scan a meal" onBack={() => router.push("/")} backIcon="close" />
      <main className="flex-1 px-4 pb-6">
        <h2 className="mt-1 mb-2.5 text-[15px] font-semibold">Which meal is this?</h2>
        <ChoiceChips label="Meal" options={MEAL_OPTIONS} value={mealType} onChange={(v) => v && setMealType(v)} allowClear={false} nowrap />

        <CameraCapture onCaptured={(dataUrl) => start(dataUrl, null)} />

        <div className="mt-6 mb-2.5 flex items-baseline justify-between">
          <h2 className="text-[17px] font-semibold">Try a sample photo</h2>
          <span className="text-xs text-muted-foreground">Demo</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {samples.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => start(s.photo_url, s.id, s.blurred)}
              className="overflow-hidden rounded-xl bg-white text-left shadow-card transition-transform active:scale-[0.97]"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img src={s.photo_url} alt="" className={cn("size-full object-cover", s.blurred && "scale-110 blur-[5px]")} />
              </div>
              <div className="px-2.5 pt-2 pb-2.5">
                <b className="block text-sm leading-[18px]">{s.title}</b>
                <span className="text-xs text-muted-foreground">{s.subtitle}</span>
              </div>
            </button>
          ))}
        </div>

        <h2 className="mt-[22px] mb-2.5 text-[15px] font-semibold">For the best result</h2>
        <ul className="grid gap-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <Scan className="size-[18px] text-fresh" /> Fit the whole plate in the frame
          </li>
          <li className="flex items-center gap-2">
            <Camera className="size-[18px] text-fresh" /> Shoot from above
          </li>
          <li className="flex items-center gap-2">
            <Sun className="size-[18px] text-fresh" /> Use good light, avoid shadows
          </li>
        </ul>
      </main>
    </>
  );
}

export default function ScanPage() {
  return (
    <Suspense fallback={<LoadState />}>
      <ScanScreen />
    </Suspense>
  );
}
