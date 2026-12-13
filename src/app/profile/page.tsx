"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AppBar } from "@/components/AppBar";
import { BottomNav } from "@/components/BottomNav";
import { ChoiceChips } from "@/components/ChoiceChips";
import { EstimateNote } from "@/components/EstimateNote";
import { LoadState } from "@/components/LoadState";
import type { User, UserUpdate } from "@/domain/types";
import { ApiError } from "@/lib/api/client";
import { useApp } from "@/lib/app-context";
import { formatNumber } from "@/lib/format";
import { ACTIVITY_OPTIONS, FOOD_PREFERENCE_OPTIONS, GOAL_OPTIONS, REGION_OPTIONS } from "@/lib/options";

type NumberField = "age" | "height_cm" | "weight_kg";
const NUMBER_FIELDS: ReadonlyArray<readonly [NumberField, string]> = [
  ["age", "Age"],
  ["height_cm", "Height (cm)"],
  ["weight_kg", "Weight (kg)"],
];

export default function ProfilePage() {
  const { ready, profile, updateProfile, targets, targetsConfig } = useApp();
  if (!ready || !profile || !targets || !targetsConfig) return <LoadState />;

  const save = async (patch: UserUpdate): Promise<boolean> => {
    try {
      await updateProfile(patch);
      return true;
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "We couldn't save that. Please try again.");
      return false;
    }
  };

  const rows = [
    ["Calories", `${formatNumber(targets.calories)} kcal`, null],
    ["Protein", `${targets.protein_g} g`, "var(--color-protein)"],
    ["Carbohydrates", `${targets.carbs_g} g`, "var(--color-carbs)"],
    ["Fat", `${targets.fat_g} g`, "var(--color-fat)"],
    ["Fibre", `${targets.fibre_g} g`, "var(--color-fibre)"],
  ] as const;

  return (
    <>
      <AppBar title={<span className="text-[22px] text-leaf">Profile</span>} />
      <main className="flex-1 px-4 pb-6">
        <p className="text-sm text-muted-foreground">Everything here is optional.</p>

        <section className="mt-3 rounded-xl bg-white px-4 pt-1 pb-[18px] shadow-card">
          <h2 className="mt-4 mb-2.5 text-[15px] font-semibold">Food preference</h2>
          <ChoiceChips label="Food preference" options={FOOD_PREFERENCE_OPTIONS} value={profile.food_preference} onChange={(v) => save({ food_preference: v })} />
          <h2 className="mt-[22px] mb-2.5 text-[15px] font-semibold">Home region</h2>
          <ChoiceChips label="Home region" options={REGION_OPTIONS} value={profile.home_region} onChange={(v) => save({ home_region: v })} />
          <h2 className="mt-[22px] mb-2.5 text-[15px] font-semibold">Goal</h2>
          <ChoiceChips label="Goal" options={GOAL_OPTIONS} value={profile.goal} onChange={(v) => save({ goal: v })} />
        </section>

        <section className="mt-3 rounded-xl bg-white px-4 pt-1 pb-[18px] shadow-card">
          <h2 className="mt-4 mb-2.5 text-[15px] font-semibold">About you</h2>
          <div className="grid grid-cols-3 gap-2">
            {NUMBER_FIELDS.map(([field, label]) => (
              <NumberInput key={field} label={label} value={profile[field]} onSave={(v) => save({ [field]: v } as UserUpdate)} />
            ))}
          </div>
          <h2 className="mt-[22px] mb-2.5 text-[15px] font-semibold">Activity level</h2>
          <ChoiceChips label="Activity level" options={ACTIVITY_OPTIONS} value={profile.activity_level} onChange={(v) => save({ activity_level: v })} />
        </section>

        <div className="mt-6 mb-2.5 flex items-baseline justify-between">
          <h2 className="text-[17px] font-semibold">Daily targets</h2>
          <span className="text-xs text-muted-foreground">Estimated</span>
        </div>
        <section className="rounded-xl bg-white px-4 py-1 shadow-card">
          {rows.map(([label, value, color]) => (
            <div key={label} className="flex min-h-10 items-center justify-between border-b border-hair text-[15px] last:border-b-0">
              <span>
                {color && <i className="mr-1.5 inline-block size-2 rounded-full align-[1px]" style={{ background: color }} />}
                {label}
              </span>
              <b className="tabular">{value}</b>
            </div>
          ))}
        </section>
        <EstimateNote className="mt-3.5">{targetsConfig.disclaimer}</EstimateNote>
      </main>
      <BottomNav />
    </>
  );
}

function NumberInput({ label, value, onSave }: { label: string; value: User[NumberField]; onSave: (v: number | null) => Promise<boolean> }) {
  const [text, setText] = useState(value === null ? "" : String(value));
  const id = `field-${label.replace(/\W+/g, "-").toLowerCase()}`;

  const commit = async () => {
    const trimmed = text.trim();
    const next = trimmed === "" ? null : Number(trimmed);
    if (next !== null && !Number.isFinite(next)) {
      setText(value === null ? "" : String(value));
      return;
    }
    if (next === value) return;
    if (!(await onSave(next))) setText(value === null ? "" : String(value));
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        value={text}
        placeholder="—"
        onChange={(e) => setText(e.target.value.replace(/[^\d.]/g, ""))}
        onBlur={commit}
        className="h-12 w-full rounded-lg border border-border bg-white px-3 text-base outline-none focus:border-fresh focus:ring-3 focus:ring-fresh/15"
      />
    </div>
  );
}
