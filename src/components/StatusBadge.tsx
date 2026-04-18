import { cn } from "@/lib/utils";
import { ReactNode } from "react";

type Tone = "success" | "warning" | "info" | "muted";

const tones: Record<Tone, string> = {
  success: "bg-[hsl(var(--primary-soft))] text-[hsl(var(--primary))]",
  warning: "bg-orange-100 text-orange-800",
  info: "bg-blue-100 text-blue-800",
  muted: "bg-muted text-muted-foreground",
};

export default function StatusBadge({ tone = "success", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", tones[tone], className)}>
      {children}
    </span>
  );
}
