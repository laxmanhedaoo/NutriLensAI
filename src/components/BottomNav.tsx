"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Home, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const path = usePathname();
  const tab = path.startsWith("/profile") ? "profile" : "today";
  const tabClass = (on: boolean) =>
    cn("flex min-h-13 flex-col items-center justify-center gap-0.5 text-xs font-semibold", on ? "text-leaf" : "text-muted-foreground");

  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-20 mt-auto grid h-[68px] grid-cols-[1fr_88px_1fr] items-center bg-white pb-[env(safe-area-inset-bottom)] shadow-nav"
    >
      <Link href="/" className={tabClass(tab === "today")} aria-current={tab === "today" ? "page" : undefined}>
        <Home className="size-6" />
        Today
      </Link>
      <div className="relative grid h-full justify-items-center">
        <Link
          href="/scan"
          aria-label="Scan a meal"
          className="-mt-[30px] grid size-[60px] place-items-center rounded-full border-4 border-white bg-fresh text-white shadow-scan transition-transform active:scale-95"
        >
          <Camera className="size-[26px]" />
        </Link>
        <span className="pointer-events-none absolute bottom-2 text-xs font-semibold text-fresh">Scan</span>
      </div>
      <Link href="/profile" className={tabClass(tab === "profile")} aria-current={tab === "profile" ? "page" : undefined}>
        <User className="size-6" />
        Profile
      </Link>
    </nav>
  );
}
