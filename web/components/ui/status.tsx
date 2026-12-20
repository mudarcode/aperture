import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPercent } from "@/lib/format";

/** Error rate shown with icon + text, never color alone. */
export function ErrorRate({ rate, count }: { rate: number; count?: number }) {
  if (rate === 0) {
    return <span className="text-muted tabular">0%</span>;
  }
  const severe = rate >= 0.05;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 tabular",
        severe ? "rounded-md bg-critical-soft px-1.5 py-0.5 font-medium text-critical-text" : "text-text",
      )}
    >
      {severe ? <CircleAlert aria-hidden className="size-3.5" /> : null}
      {formatPercent(rate)}
      {count !== undefined ? <span className={cn("font-normal", severe ? "opacity-75" : "text-muted")}>({count})</span> : null}
    </span>
  );
}

export function StatusBadge({ status }: { status: "unset" | "ok" | "error" }) {
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-critical-soft px-1.5 py-0.5 text-xs font-medium text-critical-text ring-1 ring-critical/20 ring-inset">
        <CircleAlert aria-hidden className="size-3" /> Error
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-1.5 py-0.5 text-xs text-muted ring-1 ring-border ring-inset">
      <CircleCheck aria-hidden className="size-3" /> {status === "ok" ? "OK" : "Unset"}
    </span>
  );
}

export function ServiceDot({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("size-2 shrink-0 rounded-full", className)}
      style={{ background: color, boxShadow: `0 0 0 3px color-mix(in srgb, ${color} 18%, transparent)` }}
    />
  );
}

export function ServiceChip({ name, color, className }: { name: string; color: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-xs whitespace-nowrap", className)}>
      <ServiceDot color={color} />
      {name}
    </span>
  );
}

/** A small rounded tag, e.g. span kind. */
export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted ring-1 ring-border ring-inset", className)}>
      {children}
    </span>
  );
}
