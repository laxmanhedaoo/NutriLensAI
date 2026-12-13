"use client";

import { useRef, useState } from "react";
import { Camera, ImageIcon, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { PHOTO_RULES } from "@/domain/schemas";
import { preparePhoto, PhotoError } from "@/lib/photo";
import { cn } from "@/lib/utils";

/** Take a photo or pick one from the gallery. The photo is validated and compressed before use. */
export function CameraCapture({ onCaptured }: { onCaptured: (dataUrl: string) => void }) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      onCaptured(await preparePhoto(file));
    } catch (err) {
      toast.error(err instanceof PhotoError ? err.message : "We couldn't use that photo. Please try another one.");
    } finally {
      setBusy(false);
    }
  };

  const tile = "flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl p-3 text-[15px] font-semibold shadow-card transition-transform active:scale-[0.97] disabled:opacity-60";
  const accept = PHOTO_RULES.mimeTypes.join(",");

  return (
    <div className="mt-[18px] grid grid-cols-2 gap-2.5">
      <button type="button" disabled={busy} onClick={() => cameraRef.current?.click()} className={cn(tile, "bg-fresh text-white")}>
        {busy ? <LoaderCircle className="size-7 animate-spin" /> : <Camera className="size-7" />}
        Take photo
      </button>
      <button type="button" disabled={busy} onClick={() => galleryRef.current?.click()} className={cn(tile, "bg-white")}>
        <ImageIcon className="size-7" />
        Choose from gallery
      </button>
      <input ref={cameraRef} type="file" accept={accept} capture="environment" hidden onChange={handle} />
      <input ref={galleryRef} type="file" accept={accept} hidden onChange={handle} />
    </div>
  );
}
