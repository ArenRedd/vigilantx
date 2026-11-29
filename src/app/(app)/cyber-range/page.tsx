"use client";

import { FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { PanelCard } from "@/components/app/panel-card";
import { StatusChip } from "@/components/app/status-chip";
import { FadeUp, Stagger, StaggerItem } from "@/components/ui-custom/motion";
import { useDelayedReady } from "@/hooks/use-delayed-ready";

type Run = {
  id: string;
  target: string;
  duration: string;
  verdict: "Not Exploitable" | "Exploit Confirmed" | "Inconclusive";
  time: string;
};

const RUNS: Run[] = [
  { id: "A-1042", target: "flash-cache-01", duration: "38s", verdict: "Not Exploitable", time: "2m" },
  { id: "A-1039", target: "proxy-auto", duration: "1m 04s", verdict: "Exploit Confirmed", time: "6m" },
  { id: "A-1037", target: "api-gw-02", duration: "52s", verdict: "Not Exploitable", time: "11m" },
  { id: "A-1035", target: "ldap-03", duration: "44s", verdict: "Not Exploitable", time: "14m" },
  { id: "A-1030", target: "iot-gw", duration: "1m 21s", verdict: "Exploit Confirmed", time: "22m" },
  { id: "A-1028", target: "db-cluster", duration: "31s", verdict: "Not Exploitable", time: "33m" },
];

export default function CyberRangePage() {
  const ready = useDelayedReady(700);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <PageHeader title="Cyber Range" subtitle="Virtualized exploitability validation of every alert." />
      <FadeUp className="flex flex-1 flex-col gap-gap px-gut pb-10">
        <Stagger className="grid grid-cols-1 gap-gap sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <StatCard
              title="Simulations Run"
              target={1024}
              sub="This month"
              pill={{ value: "+214", direction: "up", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Cache Hit Rate"
              target={71}
              suffix="%"
              sub="Re-used scope/topology"
              pill={{ value: "+3.0%", direction: "up", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Avg Validation"
              target={41}
              suffix="s"
              sub="Run to verdict"
              pill={{ value: "-6s", direction: "down", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Runtime Uptime"
              target={99.99}
              decimals={2}
              suffix="%"
              sub="Twelve months"
              loading={!ready}
            />
          </StaggerItem>
        </Stagger>

        <PanelCard
          title="Recent Simulations"
          badge={
            <span className="text-[11px] text-text-faint">~26 sec avg wait</span>
          }
          loading={!ready}
          className="flex-[2]"
        >
          <ul className="space-y-1">
            {RUNS.map((r) => (
              <li
                key={`${r.id}-${r.target}`}
                className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.04]"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20">
                  <FlaskConical className="size-4 text-emerald-400" />
                </span>
                <span className="w-16 shrink-0 font-mono text-[12px] font-semibold text-text-primary">
                  {r.id}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-text-muted">
                  {r.target}
                </span>
                <span className="w-16 shrink-0 text-right font-mono text-[11px] text-text-faint">
                  {r.duration}
                </span>
                <span className="w-32 shrink-0 text-right">
                  <StatusChip
                    tone={
                      r.verdict === "Not Exploitable"
                        ? "good"
                        : r.verdict === "Exploit Confirmed"
                          ? "bad"
                          : "warn"
                    }
                  >
                    {r.verdict}
                  </StatusChip>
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