import { Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function EstimateNote({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2.5 rounded-[10px] bg-cool p-3 text-[13px] leading-[18px] text-muted-foreground", className)}>
      <Info className="mt-px size-[18px] shrink-0" />
      <div>
        Nutrition values are estimates based on standard Indian recipes. {children}
      </div>
    </div>
  );
}

export function WarnNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2.5 rounded-[10px] bg-warning/10 p-3 text-[13px] leading-[18px] text-warning-text", className)}>
      <TriangleAlert className="mt-px size-[18px] shrink-0" />
      <div>{children}</div>
    </div>
  );
}
