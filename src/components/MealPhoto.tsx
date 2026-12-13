/* eslint-disable @next/next/no-img-element -- photos are user data URLs or local samples; next/image adds nothing here. */
import type { Marker } from "@/domain/types";
import { cn } from "@/lib/utils";

export type PhotoMarker = Marker & { n: number; kind: "ok" | "check" | "unknown"; onClick?: () => void };

type Props = {
  src: string;
  alt: string;
  blurred?: boolean;
  scanning?: boolean;
  markers?: PhotoMarker[];
  className?: string;
};

/** Square, centred crop. Marker x/y are fractions (0–1) of that crop. */
export function MealPhoto({ src, alt, blurred, scanning, markers = [], className }: Props) {
  return (
    <div className={cn("relative aspect-square overflow-hidden rounded-xl bg-ink", className)}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={cn("size-full object-cover select-none", blurred && "scale-110 blur-[9px]")}
      />
      {scanning && (
        <div className="absolute inset-x-0 h-[3px] animate-scanline bg-mint/90 shadow-[0_0_16px_4px_rgba(221,239,227,0.6)]" />
      )}
      {markers.map((m) => (
        <button
          key={m.n}
          type="button"
          onClick={m.onClick}
          aria-label={m.kind === "unknown" ? `Item ${m.n}, not recognised` : `Item ${m.n}`}
          style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}
          className={cn(
            "absolute -mt-3.5 -ml-3.5 size-7 rounded-full text-[13px] leading-7 font-bold shadow-[0_1px_5px_rgba(0,0,0,0.4)] after:absolute after:-inset-2",
            m.kind === "ok" && "bg-white text-leaf",
            m.kind === "check" && "bg-warning text-white",
            m.kind === "unknown" && "bg-ink text-white",
          )}
        >
          {m.kind === "unknown" ? "?" : m.n}
        </button>
      ))}
    </div>
  );
}
