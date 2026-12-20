"use client";

import { RotateCcw } from "lucide-react";
import { ErrorState } from "@/components/ui/states";
import { buttonClass } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="space-y-4">
      <ErrorState title="Something went wrong loading this page" message={error.message} />
      <button type="button" onClick={reset} className={buttonClass()}>
        <RotateCcw aria-hidden className="size-3.5" />
        Try again
      </button>
    </div>
  );
}
