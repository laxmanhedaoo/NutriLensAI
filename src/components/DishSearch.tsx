"use client";

import { useMemo, useState } from "react";
import { Info, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { calculateItem } from "@/domain/calculator";
import { portionLabel } from "@/domain/portions";
import type { Food } from "@/domain/types";
import { formatNumber } from "@/lib/format";

type Props = {
  open: boolean;
  title: string;
  foods: Food[];
  onClose: () => void;
  onPick: (foodId: string) => void;
};

export function DishSearch({ open, title, foods, onClose, onPick }: Props) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" showCloseButton={false} className="mx-auto flex h-[88dvh] max-w-md flex-col gap-0 rounded-t-2xl px-4 pt-2 shadow-sheet">
        {open && <SearchBody title={title} foods={foods} onClose={onClose} onPick={onPick} />}
      </SheetContent>
    </Sheet>
  );
}

function SearchBody({ title, foods, onClose, onPick }: Omit<Props, "open">) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foods
      .filter((f) => !q || f.name.toLowerCase().includes(q) || f.aliases.some((a) => a.toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [foods, query]);

  return (
    <>
      <div className="mx-auto mb-3 h-[5px] w-10 shrink-0 rounded-full bg-[#d9d4ca]" />
      <div className="mb-3 flex items-center justify-between">
        <SheetTitle className="text-xl font-semibold">{title}</SheetTitle>
        <Button variant="ghost" size="icon" className="text-foreground" onClick={onClose} aria-label="Close">
          <X />
        </Button>
      </div>
      <div className="relative shrink-0">
        <Search className="absolute top-3.5 left-3.5 size-5 text-muted-foreground" />
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Indian dishes, e.g. poha"
          aria-label="Search dishes"
          autoComplete="off"
          className="h-12 w-full rounded-full border border-border bg-cool pr-4 pl-11 text-base outline-none focus:border-fresh focus:bg-white focus:ring-3 focus:ring-fresh/15"
        />
      </div>
      <div className="-mx-4 mt-2.5 flex-1 overflow-y-auto px-4 pb-[env(safe-area-inset-bottom)]">
        {results.length === 0 ? (
          <div className="mt-3 flex items-start gap-2.5 rounded-[10px] bg-cool p-3 text-[13px] text-muted-foreground">
            <Info className="mt-px size-[18px] shrink-0" />
            No match for &ldquo;{query}&rdquo;. Try another name, like &ldquo;dal&rdquo; or &ldquo;roti&rdquo;. This version only covers Indian dishes.
          </div>
        ) : (
          results.map((f) => {
            const one = calculateItem(f, f.portions[0].id, 1);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onPick(f.id)}
                className="flex min-h-[60px] w-full items-center justify-between gap-3 border-b border-hair px-0.5 py-2.5 text-left"
              >
                <span>
                  <b className="block text-[15px]">{f.name}</b>
                  <span className="text-[13px] text-muted-foreground">{f.aliases.slice(0, 2).join(" · ")}</span>
                </span>
                <span className="tabular shrink-0 text-right text-[13px] text-muted-foreground">
                  {portionLabel(f.portions[0].unit, 1)}
                  <br />≈ {formatNumber(one.nutrition?.calories ?? 0)} kcal
                </span>
              </button>
            );
          })
        )}
      </div>
    </>
  );
}
