import { Aperture } from "lucide-react";
import { cn } from "@/lib/cn";

/** Aperture mark: the aperture glyph on an indigo tile. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid place-items-center rounded-lg text-white shadow-card ring-1 ring-black/5 ring-inset", className)}
      style={{ background: "linear-gradient(135deg, #6d7bff 0%, #3440c4 100%)" }}
    >
      <Aperture className="size-[62%]" strokeWidth={2.1} />
    </span>
  );
}
