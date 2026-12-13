"use client";

/* eslint-disable @next/next/no-img-element -- local sample photo. */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppBar, BrandMark } from "@/components/AppBar";
import { ChoiceChips } from "@/components/ChoiceChips";
import { LoadState } from "@/components/LoadState";
import { Button } from "@/components/ui/button";
import { FOOD_PREFERENCE_OPTIONS, GOAL_OPTIONS } from "@/lib/options";
import type { User } from "@/domain/types";
import { ApiError } from "@/lib/api/client";
import { useApp } from "@/lib/app-context";

export default function WelcomePage() {
  const router = useRouter();
  const { ready, samples, profile, updateProfile, completeOnboarding } = useApp();
  const [step, setStep] = useState<"intro" | "setup">("intro");
  const [diet, setDiet] = useState<User["food_preference"]>(null);
  const [goal, setGoal] = useState<User["goal"]>(null);
  const [saving, setSaving] = useState(false);

  if (!ready || !profile) return <LoadState />;

  const finish = async (save: boolean) => {
    setSaving(true);
    try {
      if (save) await updateProfile({ food_preference: diet, goal });
      completeOnboarding();
      router.replace("/");
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "We couldn't save that. Please try again.");
      setSaving(false);
    }
  };

  if (step === "intro") {
    const hero = samples.find((s) => !s.blurred);
    return (
      <>
        <main className="flex-1 px-5 pt-5 pb-6">
          <div className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-leaf">
            <BrandMark /> NutriLens AI
          </div>
          {hero && (
            <div className="my-[22px] aspect-[4/3] overflow-hidden rounded-[20px] shadow-[0_12px_30px_rgba(23,58,42,0.18)]">
              <img src={hero.photo_url} alt="An Indian thali" className="size-full object-cover object-[center_55%]" />
            </div>
          )}
          <h1 className="text-[30px] leading-9 font-bold tracking-tight">Know what&apos;s on your plate.</h1>
          <p className="mt-2.5 text-base leading-6 text-muted-foreground">
            Snap your meal. We find the Indian dishes, estimate the portions and show what you&apos;re eating.
          </p>
          <ol className="mt-[22px] grid gap-3.5">
            {[
              ["Snap", "a photo of your meal"],
              ["Check", "the dishes and portions"],
              ["See", "your day at a glance"],
            ].map(([b, rest], i) => (
              <li key={b} className="flex items-center gap-3 text-[15px]">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint font-bold text-fresh">{i + 1}</span>
                <span>
                  <b>{b}</b> {rest}
                </span>
              </li>
            ))}
          </ol>
        </main>
        <div className="sticky bottom-0 bg-white px-4 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))] shadow-nav">
          <Button className="w-full" onClick={() => setStep("setup")}>
            Get started
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <AppBar
        onBack={() => setStep("intro")}
        right={
          <Button variant="link" disabled={saving} onClick={() => finish(false)}>
            Skip
          </Button>
        }
      />
      <main className="flex-1 px-4 pb-6">
        <h1 className="text-[26px] leading-8 font-bold tracking-tight">Two quick questions</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Optional. They make your daily summary more useful. You can change them later.</p>
        <h2 className="mt-[22px] mb-2.5 text-[15px] font-semibold">What do you eat?</h2>
        <ChoiceChips label="Food preference" options={FOOD_PREFERENCE_OPTIONS} value={diet} onChange={setDiet} />
        <h2 className="mt-[22px] mb-2.5 text-[15px] font-semibold">What&apos;s your goal?</h2>
        <ChoiceChips label="Goal" options={GOAL_OPTIONS} value={goal} onChange={setGoal} />
      </main>
      <div className="sticky bottom-0 bg-white px-4 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))] shadow-nav">
        <Button className="w-full" disabled={saving} onClick={() => finish(true)}>
          Continue
        </Button>
      </div>
    </>
  );
}
