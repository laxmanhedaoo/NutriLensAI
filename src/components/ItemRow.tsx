"use client";

import { ChevronRight, Search, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

type ItemRowProps = {
  n: number;
  name: string;
  portion: string;
  grams: number | null;
  calories: number | null;
  needsCheck: boolean;
  onClick: () => void;
};

export function ItemRow({ n, name, portion, grams, calories, needsCheck, onClick }: ItemRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-2 flex min-h-16 w-full items-center gap-3 rounded-xl bg-white py-3 pr-2.5 pl-3 text-left shadow-card transition-transform active:scale-[0.99]"
    >
      <span className={cn("grid size-[26px] shrink-0 place-items-center rounded-full text-[13px] font-bold", needsCheck ? "bg-warning text-white" : "bg-mint text-leaf")}>
        {n}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-[22px] font-semibold">{name}</span>
        <span className="block text-sm text-muted-foreground">
          {portion}
          {grams !== null && ` · ≈ ${formatNumber(grams)} g`}
        </span>
        {needsCheck && (
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-warning/12 px-2 py-0.5 text-xs font-semibold text-warning-text">
            <TriangleAlert className="size-3" /> Check this
          </span>
        )}
      </span>
      <span className="tabular shrink-0 text-right text-base font-bold">
        {calories === null ? "—" : `≈ ${formatNumber(calories)}`}
        <span className="block text-xs font-normal text-muted-foreground">kcal</span>
      </span>
      <ChevronRight className="size-[18px] shrink-0 text-muted-foreground" />
    </button>
  );
}

export function UnrecognisedCard({ n, onSearch, onRemove }: { n: number; onSearch: () => void; onRemove: () => void }) {
  return (
    <div className="mb-2 flex gap-3 rounded-xl border-[1.5px] border-dashed border-black/35 bg-white px-3 py-3.5">
      <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-ink text-[13px] font-bold text-white">?</span>
      <div className="flex-1">
        <div className="text-[15px] leading-[22px] font-semibold">We couldn&apos;t recognise item {n}.</div>
        <div className="text-sm text-muted-foreground">Search for the dish, or remove it if it isn&apos;t food. It won&apos;t be counted until then.</div>
        <div className="mt-2.5 flex gap-2">
          <Button variant="outline" size="sm" onClick={onSearch}>
            <Search /> Search dishes
          </Button>
          <Button variant="ghost" size="sm" onClick={onRemove}>
            Remove
          </Button>
        </div>
      </div>
    </div>
  );
}
