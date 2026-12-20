import Link from "next/link";
import type { Metadata } from "next";
import { apiGet } from "@/lib/api";
import type { Service } from "@/lib/types";
import { parseWindow, WINDOWS } from "@/lib/windows";
import { assignServiceColors } from "@/lib/colors";
import { formatCount, formatDuration, formatPercent } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { WindowSelect } from "@/components/window-select";
import { Card, CardHeader } from "@/components/ui/card";
import { Table, Td, Th, Tr } from "@/components/ui/table";
import { Stat } from "@/components/ui/stat";
import { Activity, CircleAlert, Server, Timer } from "lucide-react";
import { ErrorRate, ServiceChip } from "@/components/ui/status";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  const window = parseWindow((await searchParams).window);
  const { services } = await apiGet<{ services: Service[] }>("/api/v1/services", { window });
  const colors = assignServiceColors(services.map((s) => s.name));
  const windowLabel = WINDOWS.find((w) => w.value === window)!.label.toLowerCase();

  const totalReq = services.reduce((n, s) => n + s.count, 0);
  const totalErr = services.reduce((n, s) => n + s.errorCount, 0);
  const failing = services.filter((s) => s.errorCount > 0).length;
  const slowest = services.filter((s) => s.count > 0).sort((a, b) => b.p95Ms - a.p95Ms)[0];
  const maxCount = Math.max(1, ...services.map((s) => s.count));

  return (
    <>
      <PageHeader
        title="Services"
        description={`Requests handled by each service (server, consumer, and root spans), ${windowLabel}.`}
        actions={<WindowSelect />}
      />
      <dl className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Server} label="Services" value={formatCount(services.length)} detail={failing ? `${failing} reporting errors` : "None reporting errors"} />
        <Stat icon={Activity} label="Requests" value={formatCount(totalReq)} detail="Entry spans across all services" />
        <Stat
          icon={CircleAlert}
          tone={totalErr > 0 ? "critical" : "neutral"}
          label="Failed requests"
          value={formatCount(totalErr)}
          detail={totalReq ? `${formatPercent(totalErr / totalReq)} of requests` : "No requests"}
        />
        <Stat
          icon={Timer}
          label="Slowest p95"
          value={slowest ? formatDuration(slowest.p95Ms) : "–"}
          detail={slowest ? slowest.name : "No requests"}
        />
      </dl>
      <Card>
        <CardHeader title="Service health" description="Rate, errors, and duration percentiles per service." />
        {services.length === 0 ? (
          <EmptyState title="No spans in this time range">
            Start the demo stack with <code className="font-mono">docker compose up</code>, or send OTLP traces to{" "}
            <code className="font-mono">/v1/traces</code>.
          </EmptyState>
        ) : (
          <Table label="Service health">
            <thead>
              <tr>
                <Th>Service</Th>
                <Th numeric>Requests</Th>
                <Th numeric>Error rate</Th>
                <Th numeric>p50</Th>
                <Th numeric>p95</Th>
                <Th numeric>p99</Th>
                <Th numeric>Spans</Th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <Tr key={s.name}>
                  <Td>
                    <Link
                      href={`/services/${encodeURIComponent(s.name)}?window=${window}`}
                      className="font-medium hover:text-accent"
                    >
                      <ServiceChip name={s.name} color={colors.get(s.name)!} className="text-[13px]" />
                    </Link>
                  </Td>
                  <Td numeric>
                    <span className="inline-flex items-center justify-end gap-3">
                      <span aria-hidden className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-surface-2 md:block">
                        <span className="block h-full rounded-full bg-accent/60" style={{ width: `${(s.count / maxCount) * 100}%` }} />
                      </span>
                      {formatCount(s.count)}
                    </span>
                  </Td>
                  <Td numeric>
                    <ErrorRate rate={s.errorRate} count={s.errorCount} />
                  </Td>
                  <Td numeric>{s.count ? formatDuration(s.p50Ms) : "–"}</Td>
                  <Td numeric>{s.count ? formatDuration(s.p95Ms) : "–"}</Td>
                  <Td numeric>{s.count ? formatDuration(s.p99Ms) : "–"}</Td>
                  <Td numeric className="text-muted">
                    {formatCount(s.spanCount)}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
