"use client";

import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { PanelCard } from "@/components/app/panel-card";
import { FadeUp, Stagger, StaggerItem } from "@/components/ui-custom/motion";
import { SeverityDot, type SeverityLevel } from "@/components/ui-custom/SeverityDot";
import { useDelayedReady } from "@/hooks/use-delayed-ready";

type FeedRow = { level: SeverityLevel; source: string; count: string; time: string };

const RECENT_EVENTS: FeedRow[] = [
  { level: "low", source: "firewall-01 · allow traffic", count: "12,410", time: "14s" },
  { level: "medium", source: "ids-02 · signature S-9912", count: "587", time: "40s" },
  { level: "critical", source: "proxy-auto · outbound C2", count: "91", time: "1m" },
  { level: "low", source: "vpn-gateway · auth success", count: "8,203", time: "1m" },
  { level: "medium", source: "mail-relay · SPF validation", count: "322", time: "2m" },
  { level: "low", source: "dns-01 · query volume", count: "19,884", time: "3m" },
  { level: "critical", source: "host-10.0.14.8 · lateral movement", count: "7", time: "5m" },
];

export default function SiemPage() {
  const ready = useDelayedReady(700);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <PageHeader title="SIEM Ingestion" subtitle="Event throughput and log pipeline health." />
      <FadeUp className="flex flex-1 flex-col gap-gap px-gut pb-10">
        <Stagger className="grid grid-cols-1 gap-gap sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <StatCard
              title="Events / sec"
              target={1284}
              sub="Rolling 5-minute average"
              pill={{ value: "+6.2%", direction: "up", tone: "bad" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Ingest Rate"
              target={98.4}
              decimals={1}
              suffix="%"
              sub="Collections on time"
              pill={{ value: "+0.4%", direction: "up", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Connected Sources"
              target={12}
              sub="Log / flow / endpoint streams"
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Storage Headroom"
              target={62}
              suffix="%"
              sub="13.8 TB free of 24 TB"
              loading={!ready}
            />
          </StaggerItem>
        </Stagger>

        <PanelCard
          title="Recent Events"
          badge={
            <span className="rounded-full bg-accent-primary/15 px-2 py-0.5 text-[11px] font-semibold text-accent-primary">
              Live
            </span>
          }
          loading={!ready}
          className="flex-[2]"
        >
          <ul className="space-y-1">
            {RECENT_EVENTS.map((r) => (
              <li
                key={r.source}
                className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.04]"
              >
                <SeverityDot level={r.level} pulse={r.level === "critical"} />
                <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-text-primary">
                  {r.source}
                </span>
                <span className="w-16 shrink-0 text-right font-mono text-[12px] text-text-muted">
                  {r.count}
                </span>
                <span className="w-10 shrink-0 text-right text-[11px] text-text-faint">
                  {r.time}
                </span>
              </li>
            ))}
          </ul>
        </PanelCard>
      </FadeUp>
    </div>
  );
}