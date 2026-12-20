import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiError, apiGet } from "@/lib/api";
import type { Trace } from "@/lib/types";
import { formatClock, formatDuration } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { TraceView } from "@/components/trace-view";
import { Boxes, ChevronRight, CircleAlert, Clock, Layers, Timer } from "lucide-react";
import type { ReactNode } from "react";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Trace ${(await params).id.slice(0, 8)}` };
}

export default async function TracePage({ params }: Props) {
  const { id } = await params;
  if (!/^[0-9a-f]{32}$/i.test(id)) notFound();

  let trace: Trace;
  try {
    trace = await apiGet<Trace>(`/api/v1/traces/${id.toLowerCase()}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  const root = trace.spans.find((s) => s.parentSpanId === null) ?? trace.spans[0]!;

  return (
    <>
      <PageHeader
        eyebrow={
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1">
            <Link href="/traces" className="hover:text-text">
              Traces
            </Link>
            <ChevronRight aria-hidden className="size-3 shrink-0" />
            <span className="truncate font-mono text-text">{trace.traceId}</span>
          </nav>
        }
        title={
          <span className="font-mono text-xl font-semibold tracking-tight">
            <span className="text-muted">{root.serviceName}</span> {root.name}
          </span>
        }
        description={
          <span className="mt-1 flex flex-wrap items-center gap-2">
            <Meta icon={<Timer className="size-3.5" />}>{formatDuration(trace.durationMs)}</Meta>
            <Meta icon={<Layers className="size-3.5" />}>{trace.spanCount} spans</Meta>
            <Meta icon={<Boxes className="size-3.5" />}>{trace.services.length} services</Meta>
            <Meta icon={<Clock className="size-3.5" />}>started {formatClock(trace.startTime)}</Meta>
            {trace.errorCount > 0 ? (
              <span className="tabular inline-flex items-center gap-1.5 rounded-md bg-critical-soft px-2 py-1 text-xs font-medium text-critical-text ring-1 ring-critical/20 ring-inset">
                <CircleAlert aria-hidden className="size-3.5" /> {trace.errorCount} failed spans
              </span>
            ) : null}
          </span>
        }
      />
      <TraceView trace={trace} />
    </>
  );
}

function Meta({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="tabular inline-flex items-center gap-1.5 rounded-md bg-surface px-2 py-1 text-xs text-text ring-1 ring-border ring-inset">
      <span aria-hidden className="text-muted">
        {icon}
      </span>
      {children}
    </span>
  );
}
