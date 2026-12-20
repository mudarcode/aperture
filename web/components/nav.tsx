"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Activity, GitFork, Server } from "lucide-react";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

const LINKS = [
  { href: "/services", label: "Services", icon: Server },
  { href: "/traces", label: "Traces", icon: Activity },
  { href: "/dependencies", label: "Dependencies", icon: GitFork },
];

export function Nav() {
  const pathname = usePathname();
  const params = useSearchParams();
  const window = params.get("window");
  const suffix = window ? `?window=${encodeURIComponent(window)}` : "";
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur-md supports-[backdrop-filter]:bg-surface/70">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        <Link href="/services" className="flex shrink-0 items-center gap-2.5 text-[15px] font-semibold tracking-tight">
          <Logo className="size-7" />
          <span className="hidden sm:inline">Aperture</span>
        </Link>
        <nav aria-label="Main" className="-mb-px flex h-full min-w-0 flex-1 gap-1 overflow-x-auto sm:gap-2">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + "/");
            const Icon = l.icon;
            return (
              <Link
                key={l.href}
                href={l.href + suffix}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-2 px-2 text-[13px] font-medium whitespace-nowrap text-muted transition-colors hover:text-text sm:px-3",
                  "after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent sm:after:inset-x-3",
                  active && "text-text after:bg-accent",
                )}
              >
                <Icon aria-hidden className={cn("size-4", active ? "text-accent" : "opacity-70")} />
                {l.label}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
