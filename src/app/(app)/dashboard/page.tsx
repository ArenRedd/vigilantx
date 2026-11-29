"use client";

import { useState } from "react";
import { PageHeader } from "@/components/app/page-header";
import { FadeUp } from "@/components/ui-custom/motion";
import { KpiRow } from "@/components/dashboard/kpi-rows";
import { ThreatMapPanel } from "@/components/dashboard/threat-map";
import { ActivityPanel } from "@/components/dashboard/activity-feed";
import { useDelayedReady } from "@/hooks/use-delayed-ready";

export default function DashboardPage() {
  const [range, setRange] = useState("7d");
  const [sort, setSort] = useState("newest");
  const ready = useDelayedReady(750);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <PageHeader title="Command Dashboard" subtitle="Operational picture across all connected layers." />
      <FadeUp className="flex flex-1 flex-col gap-gap px-gut pb-10">
        <KpiRow loading={!ready} />
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-gap xl:grid-cols-[1.85fr_1fr]">
          <ThreatMapPanel range={range} setRange={setRange} loading={!ready} />
          <ActivityPanel sort={sort} setSort={setSort} loading={!ready} />
        </div>
      </FadeUp>
    </div>
  );
}