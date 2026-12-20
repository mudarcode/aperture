export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">Loading</span>
      <div className="space-y-2">
        <div className="h-7 w-48 animate-pulse rounded-md bg-surface-3" />
        <div className="h-4 w-80 animate-pulse rounded-md bg-surface-2" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[104px] animate-pulse rounded-xl border border-border bg-surface" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-xl border border-border bg-surface" />
    </div>
  );
}
