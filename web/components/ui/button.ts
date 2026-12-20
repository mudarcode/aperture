import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

const base =
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-accent-contrast shadow-card hover:bg-accent-hover",
  secondary: "border border-border-strong bg-surface text-text shadow-card hover:bg-surface-2",
  ghost: "text-muted hover:bg-surface-2 hover:text-text",
  danger: "border border-border-strong bg-surface text-critical-text shadow-card hover:bg-critical-soft",
};

const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-xs",
  md: "h-8 px-3 text-[13px]",
};

/** Class names for buttons and button-styled links. */
export function buttonClass({ variant = "secondary", size = "md", className }: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

/** Text inputs and selects (selects also need the `field` class for the chevron). */
export const fieldClass =
  "field h-8 w-full rounded-md border border-border-strong bg-surface px-2.5 text-[13px] text-text shadow-card transition-colors placeholder:text-muted/70 hover:border-[var(--axis)] focus:border-accent focus:outline-none focus:ring-3 focus:ring-[var(--accent-ring)]";
