"use client";

import { Stagger, StaggerItem } from "@/components/ui-custom/motion";
import { StatCard } from "@/components/app/stat-card";
import { BarSparkline, ProgressRing, RadialArc } from "./kpi-visuals";

const sparkGreen = [28, 34, 30, 46, 38, 52, 48, 64, 58, 72, 66, 84];
const sparkAmber = [40, 36, 44, 38, 52, 44, 58, 50, 46, 62, 54, 68];

function formatContain(hours: number): string {
  const d = Math.floor(hours / 24);
  const h = Math.round(hours % 24);
  return `${d}d:${h}h`;
}

export function KpiRow({ loading = false }: { loading?: boolean }) {
  return (
    <Stagger className="grid grid-cols-1 gap-gap sm:grid-cols-2 xl:grid-cols-4">
      <StaggerItem>
        <StatCard
          title="Active Alerts"
          target={128}
          sub="96 last week · 1h avg"
          pill={{ value: "+8.2%", direction: "up", tone: "bad" }}
          visual={<BarSparkline data={sparkGreen} color="#4ade80" />}
          loading={loading}
        />
      </StaggerItem>
      <StaggerItem>
        <StatCard
          title="Confirmed Exploitable"
          target={36}
          sub="Validated by Cyber Range · 7d"
          pill={{ value: "-4.6%", direction: "down", tone: "good" }}
          visual={<ProgressRing value={62} color="#f59e0b" />}
          loading={loading}
        />
      </StaggerItem>
      <StaggerItem>
        <StatCard
          title="Pipeline Health"
          target={94}
          suffix="%"
          sub="Last 7 days · no drops"
          pill={{ value: "+2.1%", direction: "up", tone: "good" }}
          visual={<RadialArc value={94} color="#4ade80" />}
          loading={loading}
        />
      </StaggerItem>
      <StaggerItem>
        <StatCard
          title="Avg. Time to Contain"
          target={54}
          format={formatContain}
          sub="vs 2d:8h last week"
          pill={{ value: "-8.3%", direction: "down", tone: "good" }}
          visual={<BarSparkline data={sparkAmber} color="#f59e0b" />}
          loading={loading}
        />
      </StaggerItem>
    </Stagger>
  );
}