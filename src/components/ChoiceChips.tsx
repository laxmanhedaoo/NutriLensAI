"use client";

import { cn } from "@/lib/utils";

export const chipClass = (on: boolean) =>
  cn(
    "min-h-11 shrink-0 rounded-full border bg-white px-4 py-2.5 text-sm font-semibold transition-all active:scale-95",
    on ? "border-2 border-fresh bg-mint px-[15px] py-[9px] text-leaf" : "border-border",
  );

type Props<T extends string> = {
  options: ReadonlyArray<readonly [T, string]>;
  value: T | null;
  onChange: (value: T | null) => void;
  /** Tapping the selected chip again clears it (for optional answers). */
  allowClear?: boolean;
  nowrap?: boolean;
  label?: string;
};

export function ChoiceChips<T extends string>({ options, value, onChange, allowClear = true, nowrap, label }: Props<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex gap-2", nowrap ? "-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" : "flex-wrap")}
    >
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          className={chipClass(value === v)}
          onClick={() => onChange(value === v && allowClear ? null : v)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
