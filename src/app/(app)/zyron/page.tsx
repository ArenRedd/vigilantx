"use client";

import { Brain } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { PanelCard } from "@/components/app/panel-card";
import { StatusChip } from "@/components/app/status-chip";
import { BarSparkline } from "@/components/dashboard/kpi-visuals";
import { FadeUp, Stagger, StaggerItem } from "@/components/ui-custom/motion";
import { useDelayedReady } from "@/hooks/use-delayed-ready";

type Decision = {
  id: string;
  asset: string;
  score: number;
  confidence: number;
  override?: boolean;
};

const DECISIONS: Decision[] = [
  { id: "A-1042", asset: "web-app-01", score: 87, confidence: 91 },
  { id: "A-1041", asset: "mail-01", score: 72, confidence: 89, override: true },
  { id: "A-1040", asset: "hr-portal", score: 58, confidence: 84 },
  { id: "A-1039", asset: "edge-02", score: 91, confidence: 93 },
  { id: "A-1037", asset: "k8s-node-2", score: 44, confidence: 78 },
  { id: "A-1034", asset: "customer-db", score: 63, confidence: 86 },
];

export default function ZyronPage() {
  const ready = useDelayedReady(700);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <PageHeader title="Zyron AI Risk" subtitle="VigilantX risk scoring engine decisions." />
      <FadeUp className="flex flex-1 flex-col gap-gap px-gut pb-10">
        <Stagger className="grid grid-cols-1 gap-gap sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <StatCard
              title="Alerts Scored Today"
              target={342}
              sub="Automated risk assignments"
              pill={{ value: "+12%", direction: "up", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Avg Risk Score"
              target={41}
              sub="Across scored alerts"
              pill={{ value: "-9", direction: "down", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Model Confidence"
              target={87}
              suffix="%"
              sub="Weighted mean"
              pill={{ value: "+1.3%", direction: "up", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Human Overrides"
              target={4}
              sub="Edits → feedback loop"
              visual={<BarSparkline data={[3, 5, 2, 6, 4, 4]} color="#f59e0b" />}
              loading={!ready}
            />
          </StaggerItem>
        </Stagger>

        <PanelCard
          title="Recent Zyron Decisions"
          badge={
            <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-400">
              Auto
            </span>
          }
          loading={!ready}
          className="flex-[2]"
        >
          <ul className="space-y-1">
            {DECISIONS.map((d) => (
              <li
                key={d.id}
                className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.04]"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/20">
                  <Brain className="size-4 text-sky-400" />
                </span>
                <span className="w-16 shrink-0 font-mono text-[12px] font-semibold text-text-primary">
                  {d.id}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-text-muted">
                  {d.asset}
                </span>
                <span className="w-10 shrink-0 text-right font-mono text-[13px] font-bold text-accent-primary">
                  {d.score}
                </span>
                <span className="w-16 shrink-0 text-right font-mono text-[11px] text-text-faint">
                  {d.confidence}% conf
                </span>
                {d.override && (
                  <StatusChip tone="warn" className="w-24 justify-center text-right">
                    Overrode
                  </StatusChip>
                )}
              </li>
            ))}
          </ul>
        </PanelCard>
      </FadeUp>
    </div>
  );
}