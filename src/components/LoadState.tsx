"use client";

import { CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-context";

export function Skeleton({ className = "h-16" }: { className?: string }) {
  return <div className={`mb-2 animate-shimmer rounded-xl bg-[linear-gradient(90deg,var(--color-chapati)_0%,#f3efe6_50%,var(--color-chapati)_100%)] bg-[length:200%_100%] ${className}`} />;
}

/** Shown while the app's reference data loads, or if it fails. */
export function LoadState() {
  const { loadError, retry } = useApp();
  if (loadError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <CloudOff className="size-10 text-muted-foreground" />
        <p className="text-base font-semibold">{loadError}</p>
        <Button onClick={retry}>Try again</Button>
      </div>
    );
  }
  return (
    <div className="p-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-14" />
      <Skeleton className="h-48" />
      <Skeleton />
      <Skeleton />
    </div>
  );
}
