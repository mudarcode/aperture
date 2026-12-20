import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A KPI tile. `tone="critical"` tints the icon; the value itself stays neutral and is always labelled. */
export function Stat({
  label,
  value,
  detail,
  icon: Icon,
  tone = "neutral",
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  icon: LucideIcon;
  tone?: "neutral" | "critical";
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-surface px-5 py-4 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <dt className="text-xs font-medium text-muted">{label}</dt>
        <span
          aria-hidden
          className={cn(
            "grid size-7 place-items-center rounded-lg ring-1 ring-inset",
            tone === "critical" ? "bg-critical-soft text-critical-text ring-critical/20" : "bg-accent-soft text-accent ring-accent/15",
          )}
        >
          <Icon className="size-3.5" />
        </span>
      </div>
      <dd className="mt-2">
        <span className="tabular text-[28px] leading-none font-semibold tracking-tight">{value}</span>
        {detail ? <span className="mt-2 block text-xs text-muted">{detail}</span> : null}
      </dd>
    </div>
  );
}
