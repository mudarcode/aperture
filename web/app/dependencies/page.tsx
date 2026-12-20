import Link from "next/link";
import type { Metadata } from "next";
import { apiGet } from "@/lib/api";
import type { DependencyGraph, Service } from "@/lib/types";
import { parseWindow, WINDOWS } from "@/lib/windows";
import { formatCount, formatDuration } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { WindowSelect } from "@/components/window-select";
import { DependencyGraphView } from "@/components/dependency-graph";
import { Card, CardHeader } from "@/components/ui/card";
import { Table, Td, Th, Tr } from "@/components/ui/table";
import { ArrowRight } from "lucide-react";
import { assignServiceColors } from "@/lib/colors";
import { ErrorRate, ServiceChip } from "@/components/ui/status";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Dependencies" };

export default async function DependenciesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  const window = parseWindow((await searchParams).window);
  const [graph, { services }] = await Promise.all([
    apiGet<DependencyGraph>("/api/v1/dependencies", { window }),
    apiGet<{ services: Service[] }>("/api/v1/services", { window }),
  ]);
  const colors = assignServiceColors([...graph.nodes.map((n) => n.id), ...services.map((s) => s.name)]);
  const label = WINDOWS.find((w) => w.value === window)!.label.toLowerCase();

  return (
    <>
      <PageHeader
        title="Dependencies"
        description={`Service calls derived from parent/child spans that cross a service boundary, ${label}.`}
        actions={<WindowSelect />}
      />
      {services.length === 0 ? (
        <Card>
          <EmptyState title="No spans in this time range" />
        </Card>
      ) : (
        <>
          <Card className="mb-6 overflow-hidden">
            <CardHeader title="Service map" description="Edges show call volume, p95 latency of the callee, and error rate. Red edges fail 5% or more. Hover a service to highlight its calls." />
            <DependencyGraphView graph={graph} services={services} window={window} />
          </Card>
          <Card>
            <CardHeader title="Calls" description="Every caller → callee pair in the map above." />
            {graph.edges.length === 0 ? (
              <EmptyState title="No cross-service calls in this time range" />
            ) : (
              <Table label="Service calls">
                <thead>
                  <tr>
                    <Th>Caller</Th>
                    <Th>Callee</Th>
                    <Th numeric>Calls</Th>
                    <Th numeric>Error rate</Th>
                    <Th numeric>p50</Th>
                    <Th numeric>p95</Th>
                    <Th numeric>p99</Th>
                  </tr>
                </thead>
                <tbody>
                  {graph.edges.map((e) => (
                    <Tr key={`${e.source}->${e.target}`}>
                      <Td>
                        <Link className="font-medium hover:text-accent" href={`/services/${encodeURIComponent(e.source)}?window=${window}`}>
                          <ServiceChip name={e.source} color={colors.get(e.source) ?? "var(--series-1)"} className="text-[13px]" />
                        </Link>
                      </Td>
                      <Td>
                        <span className="inline-flex items-center gap-3">
                          <ArrowRight aria-hidden className="size-3.5 text-muted" />
                          <Link className="font-medium hover:text-accent" href={`/services/${encodeURIComponent(e.target)}?window=${window}`}>
                            <ServiceChip name={e.target} color={colors.get(e.target) ?? "var(--series-1)"} className="text-[13px]" />
                          </Link>
                        </span>
                      </Td>
                      <Td numeric>{formatCount(e.count)}</Td>
                      <Td numeric>
                        <ErrorRate rate={e.errorRate} count={e.errorCount} />
                      </Td>
                      <Td numeric>{formatDuration(e.p50Ms)}</Td>
                      <Td numeric>{formatDuration(e.p95Ms)}</Td>
                      <Td numeric>{formatDuration(e.p99Ms)}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </>
      )}
    </>
  );
}
