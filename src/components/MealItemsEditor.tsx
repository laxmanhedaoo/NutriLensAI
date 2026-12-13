"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DishEditor } from "@/components/DishEditor";
import { DishSearch } from "@/components/DishSearch";
import { WarnNote } from "@/components/EstimateNote";
import { ItemRow, UnrecognisedCard } from "@/components/ItemRow";
import { calculateItem, findPortion, needsCheck } from "@/domain/calculator";
import { portionLabel } from "@/domain/portions";
import type { EditableItem, Food } from "@/domain/types";

type Props = {
  items: EditableItem[];
  foods: Food[];
  foodsById: Map<string, Food>;
  onChange: (items: EditableItem[]) => void;
  /** Lets the parent open the editor, e.g. from a photo marker. */
  editingUid?: string | null;
  onEditingChange?: (uid: string | null) => void;
  heading?: React.ReactNode;
  emptyState?: React.ReactNode;
  addLabel?: string;
  /** Show "check this" warnings for low-confidence items. Only while reviewing a new scan. */
  showChecks?: boolean;
};

type SearchState = { mode: "add" } | { mode: "replace"; uid: string } | null;

/**
 * The correction flow (GuardRails: mandatory). Users can change a dish, adjust its portion,
 * add missed items and remove wrong ones — before or after saving.
 */
export function MealItemsEditor({ items, foods, foodsById, onChange, editingUid, onEditingChange, heading, emptyState, addLabel = "Add a missed item", showChecks = true }: Props) {
  const [localEditing, setLocalEditing] = useState<string | null>(null);
  const [search, setSearch] = useState<SearchState>(null);
  const editing = editingUid !== undefined ? editingUid : localEditing;
  const setEditing = (uid: string | null) => (onEditingChange ? onEditingChange(uid) : setLocalEditing(uid));

  const known = items.filter((i) => i.food_id);
  const unknown = items.filter((i) => !i.food_id);
  const flag = (i: EditableItem) => showChecks && needsCheck(i.confidence, i.is_user_edited);
  const toCheck = known.filter(flag).length;
  const editingItem = items.find((i) => i.uid === editing && i.food_id) ?? null;

  const patch = (uid: string, p: Partial<EditableItem>) => onChange(items.map((i) => (i.uid === uid ? { ...i, ...p } : i)));

  const remove = (uid: string) => {
    const before = items;
    const item = items.find((i) => i.uid === uid);
    setEditing(null);
    onChange(items.filter((i) => i.uid !== uid));
    const name = item?.food_id ? (foodsById.get(item.food_id)?.name ?? "Item") : `Item ${item?.n ?? ""}`;
    toast(`${name} removed`, { action: { label: "Undo", onClick: () => onChange(before) } });
  };

  const pick = (foodId: string) => {
    const food = foodsById.get(foodId);
    if (!food || !search) return;
    if (search.mode === "replace") {
      patch(search.uid, { food_id: food.id, label: food.name, portion_id: food.portions[0].id, quantity: 1, is_user_edited: true });
      setSearch(null);
      setEditing(search.uid);
    } else {
      const uid = crypto.randomUUID();
      const n = items.reduce((m, i) => Math.max(m, i.n), 0) + 1;
      onChange([
        ...items,
        { uid, n, food_id: food.id, label: food.name, portion_id: food.portions[0].id, quantity: 1, confidence: null, is_user_edited: true, marker: null },
      ]);
      setSearch(null);
      setEditing(uid);
    }
  };

  return (
    <>
      {heading}
      {toCheck > 0 && (
        <WarnNote className="mb-2.5">
          Please check {toCheck === 1 ? "the item" : `the ${toCheck} items`} marked in yellow. We&apos;re not fully sure about {toCheck === 1 ? "it" : "them"}.
        </WarnNote>
      )}
      {items.length === 0 && emptyState}
      {known.map((item) => {
        const food = foodsById.get(item.food_id as string);
        if (!food) return null;
        const calc = calculateItem(food, item.portion_id, item.quantity);
        return (
          <ItemRow
            key={item.uid}
            n={item.n}
            name={food.name}
            portion={portionLabel(findPortion(food, item.portion_id).unit, item.quantity)}
            grams={calc.estimated_grams}
            calories={calc.nutrition?.calories ?? null}
            needsCheck={flag(item)}
            onClick={() => setEditing(item.uid)}
          />
        );
      })}
      {unknown.map((item) => (
        <UnrecognisedCard key={item.uid} n={item.n} onSearch={() => setSearch({ mode: "replace", uid: item.uid })} onRemove={() => remove(item.uid)} />
      ))}
      <Button variant="outline" className="mt-1.5 w-full" onClick={() => setSearch({ mode: "add" })}>
        <Plus /> {addLabel}
      </Button>

      <DishEditor
        item={editingItem}
        food={editingItem?.food_id ? foodsById.get(editingItem.food_id) : undefined}
        onClose={() => setEditing(null)}
        onChange={(p) => editingItem && patch(editingItem.uid, p)}
        onChangeDish={() => {
          if (!editingItem) return;
          setSearch({ mode: "replace", uid: editingItem.uid });
          setEditing(null);
        }}
        onRemove={() => editingItem && remove(editingItem.uid)}
        showCheck={showChecks}
      />
      <DishSearch
        open={search !== null}
        title={search?.mode === "add" ? "Add a dish" : "Which dish is it?"}
        foods={foods}
        onClose={() => setSearch(null)}
        onPick={pick}
      />
    </>
  );
}
