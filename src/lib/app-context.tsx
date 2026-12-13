"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api/client";
import type { Draft, Food, NutritionTargets, Sample, TargetsConfig, User, UserUpdate } from "@/domain/types";

const ONBOARDED_KEY = "nutrilens:onboarded";
const DRAFT_KEY = "nutrilens:draft";

type AppState = {
  ready: boolean;
  loadError: string | null;
  foods: Food[];
  foodsById: Map<string, Food>;
  samples: Sample[];
  targetsConfig: TargetsConfig | null;
  targets: NutritionTargets | null;
  profile: User | null;
  updateProfile: (patch: UserUpdate) => Promise<void>;
  onboarded: boolean;
  completeOnboarding: () => void;
  draft: Draft | null;
  setDraft: (draft: Draft | null) => void;
  /** Bumped whenever meals change, so lists can reload. */
  mealsVersion: number;
  mealsChanged: () => void;
  retry: () => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [foods, setFoods] = useState<Food[]>([]);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [targetsConfig, setTargetsConfig] = useState<TargetsConfig | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [onboarded, setOnboarded] = useState(false);
  const [draft, setDraftState] = useState<Draft | null>(null);
  const [mealsVersion, setMealsVersion] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setOnboarded(window.localStorage.getItem(ONBOARDED_KEY) === "1");
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY);
      if (raw) setDraftState(JSON.parse(raw) as Draft);
    } catch {
      window.sessionStorage.removeItem(DRAFT_KEY);
    }
    Promise.all([api.getFoods(), api.getSamples(), api.getTargets(), api.getProfile()])
      .then(([f, s, t, p]) => {
        if (cancelled) return;
        setFoods(f);
        setSamples(s);
        setTargetsConfig(t);
        setProfile(p);
        setLoadError(null);
        setReady(true);
      })
      .catch((e: unknown) => {
        if (!cancelled) setLoadError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const setDraft = useCallback((d: Draft | null) => {
    setDraftState(d);
    try {
      if (d) window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
      else window.sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* A draft that can't be kept across reloads still works in memory. */
    }
  }, []);

  const updateProfile = useCallback(async (patch: UserUpdate) => {
    setProfile(await api.updateProfile(patch));
  }, []);

  const completeOnboarding = useCallback(() => {
    window.localStorage.setItem(ONBOARDED_KEY, "1");
    setOnboarded(true);
  }, []);

  const value = useMemo<AppState>(() => {
    const goal = profile?.goal ?? targetsConfig?.default_goal ?? "maintain";
    return {
      ready,
      loadError,
      foods,
      foodsById: new Map(foods.map((f) => [f.id, f])),
      samples,
      targetsConfig,
      targets: targetsConfig ? targetsConfig.by_goal[goal] : null,
      profile,
      updateProfile,
      onboarded,
      completeOnboarding,
      draft,
      setDraft,
      mealsVersion,
      mealsChanged: () => setMealsVersion((v) => v + 1),
      retry: () => setAttempt((a) => a + 1),
    };
  }, [ready, loadError, foods, samples, targetsConfig, profile, updateProfile, onboarded, completeOnboarding, draft, setDraft, mealsVersion]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
