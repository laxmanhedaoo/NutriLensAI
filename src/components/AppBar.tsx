"use client";

import { ChevronLeft, Leaf, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  title?: React.ReactNode;
  brand?: boolean;
  onBack?: () => void;
  backIcon?: "back" | "close";
  right?: React.ReactNode;
};

export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <span
      className="grid place-items-center rounded-[9px] bg-leaf text-white"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Leaf className="size-[18px]" />
    </span>
  );
}

export function AppBar({ title, brand, onBack, backIcon = "back", right }: Props) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-1 bg-background/95 px-2 backdrop-blur">
      {onBack ? (
        <Button variant="ghost" size="icon" className="text-foreground" onClick={onBack} aria-label={backIcon === "close" ? "Close" : "Back"}>
          {backIcon === "close" ? <X className="size-[22px]" /> : <ChevronLeft className="size-6" />}
        </Button>
      ) : (
        <span className="w-2" />
      )}
      {brand ? (
        <div className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-leaf">
          <BrandMark />
          NutriLens AI
        </div>
      ) : (
        <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>
      )}
      {brand && <div className="flex-1" />}
      {right}
    </header>
  );
}
