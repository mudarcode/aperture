"use client";

import { Moon, Sun } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

/** Flips between light and dark; the choice is saved and applied before paint by the layout script. */
export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const current = root.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("aperture-theme", next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  };
  return (
    <button type="button" onClick={toggle} aria-label="Toggle color theme" title="Toggle color theme" className={buttonClass({ variant: "ghost", className: "size-8 px-0" })}>
      {/* Both icons render; CSS shows the one for the active theme, so server and client markup match. */}
      <Sun aria-hidden className="theme-icon-light size-4" />
      <Moon aria-hidden className="theme-icon-dark size-4" />
    </button>
  );
}
