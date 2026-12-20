"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, CircleAlert, Route, Unlink } from "lucide-react";
import type { Attributes, Span, Trace } from "@/lib/types";
import { buildTree, criticalPath, serviceBreakdown, visibleRows, type TreeRow } from "@/lib/trace-tree";
import { assignServiceColors } from "@/lib/colors";
import { formatAttribute, formatClock, formatDuration } from "@/lib/format";
import { cn } from "@/lib/cn";
import { ServiceDot, StatusBadge, Tag } from "@/components/ui/status";
import { buttonClass } from "@/components/ui/button";

export function TraceView({ trace }: { trace: Trace }) {
  const rows = useMemo(() => buildTree(trace.spans), [trace.spans]);
  const critical = useMemo(() => criticalPath(trace.spans), [trace.spans]);
  const breakdown = useMemo(() => serviceBreakdown(rows), [rows]);
  const colors = useMemo(() => assignServiceColors(trace.services), [trace.services]);
  // The most likely root cause: the earliest failed span with no failed children.
  const firstError = useMemo(() => {
    const failedParents = new Set(rows.filter((r) => r.span.statusCode === "error" && r.span.parentSpanId).map((r) => r.span.parentSpanId));
    const leaves = rows.filter((r) => r.span.statusCode === "error" && !failedParents.has(r.span.spanId));
    return leaves.sort((a, b) => a.span.startOffsetMs - b.span.startOffsetMs)[0];
  }, [rows]);

  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(firstError?.span.spanId ?? rows[0]?.span.spanId ?? null);
  const [showCritical, setShowCritical] = useState(false);

  const shown = visibleRows(rows, collapsed);
  const selectedRow = rows.find((r) => r.span.spanId === selected) ?? null;
  const total = Math.max(trace.durationMs, 0.001);

  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-6">
      <Breakdown breakdown={breakdown} colors={colors} total={breakdown.reduce((s, b) => s + b.selfTimeMs, 0)} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-label="Span waterfall" className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold tracking-tight">Waterfall</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={showCritical}
                onClick={() => setShowCritical((v) => !v)}
                className={buttonClass({
                  size: "sm",
                  className: cn(showCritical && "border-accent/40 bg-accent-soft text-accent hover:bg-accent-soft"),
                })}
              >
                <Route aria-hidden className="size-3.5" /> Critical path
              </button>
              <button type="button" onClick={() => setCollapsed(new Set())} className={buttonClass({ size: "sm" })}>
                Expand all
              </button>
              {firstError ? (
                <button
                  type="button"
                  onClick={() => setSelected(firstError.span.spanId)}
                  className={buttonClass({ size: "sm", variant: "danger" })}
                >
                  <CircleAlert aria-hidden className="size-3.5" /> Root-cause error
                </button>
              ) : null}
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              <TimeAxis total={total} />
              <ul role="tree" aria-label="Spans">
                {shown.map((row) => (
                  <WaterfallRow
                    key={row.span.spanId}
                    row={row}
                    total={total}
                    color={colors.get(row.span.serviceName) ?? "var(--series-1)"}
                    selected={row.span.spanId === selected}
                    collapsed={collapsed.has(row.span.spanId)}
                    dimmed={showCritical && !critical.has(row.span.spanId)}
                    critical={showCritical && critical.has(row.span.spanId)}
                    onSelect={() => setSelected(row.span.spanId)}
                    onToggle={() => toggle(row.span.spanId)}
                  />
                ))}
              </ul>
            </div>
          </div>
        </section>

        <aside aria-label="Span details" className="min-w-0">
          {selectedRow ? <SpanDetails row={selectedRow} color={colors.get(selectedRow.span.serviceName) ?? "var(--series-1)"} onCritical={critical.has(selectedRow.span.spanId)} /> : null}
        </aside>
      </div>
    </div>
  );
}

const LABEL_WIDTH = 300;
const SECTION_TITLE = "text-[11px] font-medium tracking-wide text-muted uppercase";

/** Quarter gridlines behind the bars, aligned with the time axis ticks. */
function Gridlines() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-y-0 right-5 left-0">
      {[0.25, 0.5, 0.75].map((t) => (
        <span key={t} className="absolute inset-y-0 w-px bg-grid" style={{ left: `${t * 100}%` }} />
      ))}
    </span>
  );
}

function TimeAxis({ total }: { total: number }) {
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <div className="flex border-b border-border bg-surface-2/60 text-[11px] font-medium text-muted" aria-hidden>
      <div style={{ width: LABEL_WIDTH }} className="shrink-0 px-5 py-2 tracking-wide uppercase">
        Service · operation
      </div>
      <div className="flex-1 py-2 pr-5">
        <div className="relative">
          {ticks.map((t) => (
            <span
              key={t}
              className={cn("tabular absolute whitespace-nowrap", t === 0 ? "" : t === 1 ? "-translate-x-full" : "-translate-x-1/2")}
              style={{ left: `${t * 100}%` }}
            >
              {formatDuration(total * t)}
            </span>
          ))}
          &nbsp;
        </div>
      </div>
    </div>
  );
}

function WaterfallRow({
  row,
  total,
  color,
  selected,
  collapsed,
  dimmed,
  critical,
  onSelect,
  onToggle,
}: {
  row: TreeRow;
  total: number;
  color: string;
  selected: boolean;
  collapsed: boolean;
  dimmed: boolean;
  critical: boolean;
  onSelect: () => void;
  onToggle: () => void;
}) {
  const { span, depth, childCount, orphan } = row;
  const left = (span.startOffsetMs / total) * 100;
  const width = Math.max((span.durationMs / total) * 100, 0.3);
  const isError = span.statusCode === "error";
  const labelRight = left + width < 70;

  return (
    <li
      role="treeitem"
      aria-selected={selected}
      aria-expanded={childCount > 0 ? !collapsed : undefined}
      aria-level={depth + 1}
      className={cn(
        "group relative flex border-b border-border transition-colors last:border-b-0",
        selected ? "bg-accent-soft/70 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent" : "hover:bg-surface-2/70",
        dimmed && "opacity-35",
      )}
    >
      <div style={{ width: LABEL_WIDTH }} className="flex shrink-0 items-center gap-1 py-1 pr-2 pl-3">
        <span style={{ width: depth * 12 }} className="shrink-0" aria-hidden />
        {childCount > 0 ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label={`${collapsed ? "Expand" : "Collapse"} ${span.name}`}
            className="grid size-5 shrink-0 place-items-center rounded text-muted hover:bg-surface-3 hover:text-text"
          >
            {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>
        ) : (
          <span className="size-5 shrink-0" aria-hidden />
        )}
        <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 items-center gap-1.5 text-left">
          <span aria-hidden className="h-6 w-[3px] shrink-0 rounded-full" style={{ background: color }} />
          <span className="min-w-0">
            <span className="block truncate text-[11px] leading-snug text-muted">
              {span.serviceName}
              {collapsed ? ` · ${childCount} hidden` : ""}
            </span>
            <span className="flex items-center gap-1 truncate text-[12.5px] leading-snug font-medium">
              {isError ? <CircleAlert aria-label="Error" className="size-3 shrink-0 text-critical-text" /> : null}
              {orphan ? <Unlink aria-label="Parent span not received" className="size-3 shrink-0 text-muted" /> : null}
              <span className="truncate">{span.name || "(unnamed)"}</span>
            </span>
          </span>
        </button>
      </div>
      <button type="button" onClick={onSelect} tabIndex={-1} aria-hidden className="relative flex-1 py-1 pr-5">
        <Gridlines />
        <span className="relative block h-full">
          <span
            className={cn("absolute top-1/2 h-3.5 -translate-y-1/2 rounded-[4px] shadow-[inset_0_-1px_0_rgba(0,0,0,0.12)]", critical && "ring-2 ring-text ring-offset-1 ring-offset-surface")}
            style={{ left: `${left}%`, width: `max(2px, ${width}%)`, background: isError ? "var(--critical)" : color }}
          />
          <span
            className="tabular absolute top-1/2 -translate-y-1/2 text-[11px] whitespace-nowrap text-muted"
            style={labelRight ? { left: `calc(${left + width}% + 6px)` } : { right: `calc(${100 - left}% + 6px)` }}
          >
            {formatDuration(span.durationMs)}
          </span>
        </span>
      </button>
    </li>
  );
}

function Breakdown({
  breakdown,
  colors,
  total,
}: {
  breakdown: ReturnType<typeof serviceBreakdown>;
  colors: Map<string, string>;
  total: number;
}) {
  return (
    <section aria-label="Time by service" className="rounded-xl border border-border bg-surface p-5 shadow-card">
      <h2 className="text-sm font-semibold tracking-tight">Where the time went</h2>
      <p className="mt-0.5 text-xs text-muted">Self time per service: span time not spent waiting on child spans.</p>
      <div className="mt-4 flex h-2.5 w-full gap-[3px] overflow-hidden rounded-full" aria-hidden>
        {breakdown.map((b) =>
          b.selfTimeMs > 0 ? (
            <span key={b.service} style={{ width: `${(b.selfTimeMs / total) * 100}%`, background: colors.get(b.service) }} className="h-full" />
          ) : null,
        )}
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 text-xs sm:grid-cols-2 lg:grid-cols-3">
        {breakdown.map((b) => (
          <li key={b.service} className="flex items-center gap-2">
            <ServiceDot color={colors.get(b.service) ?? "var(--series-1)"} />
            <Link href={`/services/${encodeURIComponent(b.service)}`} className="truncate font-medium hover:text-accent">
              {b.service}
            </Link>
            <span className="tabular ml-auto text-muted">
              {formatDuration(b.selfTimeMs)} · {total > 0 ? Math.round((b.selfTimeMs / total) * 100) : 0}%
              {b.errors > 0 ? <span className="text-critical-text"> · {b.errors} err</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SpanDetails({ row, color, onCritical }: { row: TreeRow; color: string; onCritical: boolean }) {
  const s: Span = row.span;
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-card xl:sticky xl:top-20">
      <div className="border-b border-border px-5 py-4">
        <p className="flex items-center gap-2 text-xs text-muted">
          <ServiceDot color={color} />
          {s.serviceName}
          <Tag>{s.kind}</Tag>
        </p>
        <h2 className="mt-2 font-mono text-[15px] font-semibold break-all">{s.name || "(unnamed)"}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusBadge status={s.statusCode} />
          {onCritical ? <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-xs font-medium text-accent ring-1 ring-accent/20 ring-inset">On critical path</span> : null}
          {row.orphan ? <Tag>Parent not received</Tag> : null}
        </div>
        {s.statusMessage ? (
          <p className="mt-3 rounded-md bg-critical-soft px-2.5 py-2 font-mono text-xs break-words text-critical-text">{s.statusMessage}</p>
        ) : null}
      </div>
      <dl className="grid grid-cols-3 gap-x-3 gap-y-3 border-b border-border px-5 py-4 text-xs">
        <Fact label="Duration" value={formatDuration(s.durationMs)} />
        <Fact label="Self time" value={formatDuration(row.selfTimeMs)} />
        <Fact label="Starts at" value={`+${formatDuration(s.startOffsetMs)}`} />
        <div className="col-span-3">
          <Fact label="Start" value={formatClock(s.startTime)} />
        </div>
        <div className="col-span-3">
          <Fact label="Span ID" value={s.spanId} mono />
        </div>
        {s.parentSpanId ? (
          <div className="col-span-3">
            <Fact label="Parent span ID" value={s.parentSpanId} mono />
          </div>
        ) : null}
      </dl>
      <AttrSection title="Attributes" attrs={s.attributes} dropped={s.droppedAttributesCount} />
      {s.events.length > 0 ? (
        <section className="border-b border-border px-5 py-4">
          <h3 className={SECTION_TITLE}>Events ({s.events.length})</h3>
          <ol className="mt-2 space-y-2">
            {s.events.map((e, i) => (
              <li key={i} className="text-xs">
                <p>
                  <span className="tabular text-muted">+{formatDuration(e.startOffsetMs)}</span> <span className="font-medium">{e.name}</span>
                </p>
                <AttrList attrs={e.attributes} />
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {s.links.length > 0 ? (
        <section className="border-b border-border px-5 py-4">
          <h3 className={SECTION_TITLE}>Links ({s.links.length})</h3>
          <ul className="mt-2 space-y-1 text-xs">
            {s.links.map((l, i) => (
              <li key={i}>
                <Link href={`/traces/${l.trace_id}`} className="font-mono text-accent hover:underline">
                  {l.trace_id.slice(0, 16)}… / {l.span_id}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <AttrSection title="Resource" attrs={s.resourceAttributes} dropped={0} />
      {s.scopeName ? (
        <p className="px-5 py-3 text-xs break-all text-muted">
          Instrumentation scope: <span className="font-mono">{s.scopeName}</span>
          {s.scopeVersion ? ` ${s.scopeVersion}` : ""}
        </p>
      ) : null}
    </div>
  );
}

function Fact({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className={cn("tabular mt-0.5 break-all font-medium", mono && "font-mono font-normal")}>{value}</dd>
    </div>
  );
}

function AttrSection({ title, attrs, dropped }: { title: string; attrs: Attributes; dropped: number }) {
  const n = Object.keys(attrs).length;
  return (
    <section className="border-b border-border px-5 py-4 last:border-b-0">
      <h3 className={SECTION_TITLE}>
        {title} ({n})
      </h3>
      {n === 0 ? <p className="mt-1 text-xs text-muted">None</p> : <AttrList attrs={attrs} />}
      {dropped > 0 ? <p className="mt-1 text-xs text-muted">{dropped} attributes dropped by the SDK</p> : null}
    </section>
  );
}

function AttrList({ attrs }: { attrs: Attributes }) {
  const entries = Object.entries(attrs).sort(([a], [b]) => a.localeCompare(b));
  if (entries.length === 0) return null;
  return (
    <dl className="mt-2 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-3 gap-y-1.5 text-xs">
      {entries.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="truncate font-mono text-muted" title={k}>
            {k}
          </dt>
          <dd className="font-mono break-all">{formatAttribute(v)}</dd>
        </div>
      ))}
    </dl>
  );
}
