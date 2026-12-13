"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { chipClass } from "@/components/ChoiceChips";
import { WarnNote } from "@/components/EstimateNote";
import { calculateItem, findPortion, gramsFor, needsCheck } from "@/domain/calculator";
import { formatQuantity, MAX_QUANTITY, portionLabel, unitInfo } from "@/domain/portions";
import type { EditableItem, Food } from "@/domain/types";
import { formatGrams, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  item: EditableItem | null;
  food: Food | undefined;
  onClose: () => void;
  onChange: (patch: Partial<EditableItem>) => void;
  onChangeDish: () => void;
  onRemove: () => void;
  showCheck?: boolean;
};

/** Bottom sheet for correcting one dish: portion, quantity, dish or removal. */
export function DishEditor({ item, food, onClose, onChange, onChangeDish, onRemove, showCheck = true }: Props) {
  const open = item !== null && food !== undefined;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" showCloseButton={false} className="mx-auto max-h-[88dvh] max-w-md gap-0 overflow-y-auto rounded-t-2xl px-4 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-sheet">
        {open && <EditorBody item={item} food={food} onClose={onClose} onChange={onChange} onChangeDish={onChangeDish} onRemove={onRemove} showCheck={showCheck} />}
      </SheetContent>
    </Sheet>
  );
}

function EditorBody({ item, food, onClose, onChange, onChangeDish, onRemove, showCheck }: Omit<Props, "item" | "food"> & { item: EditableItem; food: Food }) {
  const portion = findPortion(food, item.portion_id);
  const unit = unitInfo(portion.unit);
  const options = unit.options.includes(item.quantity) ? unit.options : [...unit.options, item.quantity].sort((a, b) => a - b);
  const calc = calculateItem(food, portion.id, item.quantity);
  const n = calc.nutrition;
  const setQuantity = (q: number) =>
    onChange({ quantity: Math.min(MAX_QUANTITY, Math.max(unit.step, Math.round(q * 2) / 2)), portion_id: portion.id, is_user_edited: true });

  return (
    <>
      <div className="mx-auto mb-3 h-[5px] w-10 rounded-full bg-[#d9d4ca]" />
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">Item {item.n}</div>
          <SheetTitle className="text-xl leading-7 font-semibold">{food.name}</SheetTitle>
          <SheetDescription className="text-sm">{food.aliases.slice(0, 2).join(" · ")}</SheetDescription>
        </div>
        <Button variant="link" size="sm" onClick={onChangeDish}>
          Change dish
        </Button>
      </div>

      {showCheck && needsCheck(item.confidence, item.is_user_edited) && (
        <WarnNote>We&apos;re not fully sure about this one. Check the dish and portion, then tap Done.</WarnNote>
      )}

      {food.portions.length > 1 && (
        <>
          <div className="mt-[18px] mb-2.5 text-sm font-semibold">Measure</div>
          <div className="flex flex-wrap gap-2">
            {food.portions.map((p) => (
              <button key={p.id} type="button" className={chipClass(p.id === portion.id)} onClick={() => onChange({ portion_id: p.id, quantity: 1, is_user_edited: true })}>
                {unitInfo(p.unit).one}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="mt-[18px] mb-2.5 text-sm font-semibold">How much?</div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {options.map((q) => (
          <button
            key={q}
            type="button"
            aria-pressed={item.quantity === q}
            onClick={() => setQuantity(q)}
            className={cn(chipClass(item.quantity === q), "flex min-w-[78px] flex-col items-center leading-[18px]")}
          >
            {portionLabel(portion.unit, q)}
            <small className="text-xs font-normal text-muted-foreground">≈ {gramsFor(portion, q)} g</small>
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between rounded-full bg-cool p-1.5">
        <Button variant="outline" size="icon" className="border-border bg-white text-foreground" aria-label="Less" onClick={() => setQuantity(item.quantity - unit.step)} disabled={item.quantity <= unit.step}>
          <Minus />
        </Button>
        <div className="text-base">
          <b className="tabular text-lg">{formatQuantity(item.quantity)}</b> {item.quantity <= 1 ? unit.one : unit.many}
          <span className="text-sm text-muted-foreground"> · ≈ {calc.estimated_grams} g</span>
        </div>
        <Button variant="outline" size="icon" className="border-border bg-white text-foreground" aria-label="More" onClick={() => setQuantity(item.quantity + unit.step)} disabled={item.quantity >= MAX_QUANTITY}>
          <Plus />
        </Button>
      </div>

      {n && (
        <div className="mt-[18px] rounded-xl bg-mint px-3.5 py-3">
          <div className="tabular text-xl font-bold text-leaf">≈ {formatNumber(n.calories)} kcal</div>
          <div className="tabular mt-1 flex flex-wrap gap-3 text-[13px]">
            <Macro color="var(--color-protein)" label="Protein" value={n.protein_g} />
            <Macro color="var(--color-carbs)" label="Carbs" value={n.carbs_g} />
            <Macro color="var(--color-fat)" label="Fat" value={n.fat_g} />
            <Macro color="var(--color-fibre)" label="Fibre" value={n.fibre_g} />
          </div>
        </div>
      )}

      <div className="mt-[18px] flex gap-2.5">
        <Button variant="destructive" onClick={onRemove}>
          <Trash2 /> Remove
        </Button>
        <Button
          className="flex-1"
          onClick={() => {
            onChange({ is_user_edited: true });
            onClose();
          }}
        >
          Done
        </Button>
      </div>
    </>
  );
}

function Macro({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <span>
      <i className="mr-1.5 inline-block size-2 rounded-full align-[1px]" style={{ background: color }} />
      {label} {formatGrams(value)} g
    </span>
  );
}
