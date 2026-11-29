"use client";

import { Zap } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { PanelCard } from "@/components/app/panel-card";
import { StatusChip } from "@/components/app/status-chip";
import { AvatarChip } from "@/components/ui-custom/AvatarChip";
import { FadeUp, Stagger, StaggerItem } from "@/components/ui-custom/motion";
import { useDelayedReady } from "@/hooks/use-delayed-ready";

type Response = {
  playbook: string;
  action: string;
  actor: string;
  automated: boolean;
  time: string;
  status: "Success" | "Failed";
};

const RESPONSES: Response[] = [
  { playbook: "Contain Host", action: "Isolated 10.0.14.8", actor: "Orchestrator", automated: true, time: "2m", status: "Success" },
  { playbook: "Block IP", action: "Applied iptables rule to edge-02", actor: "Orchestrator", automated: true, time: "6m", status: "Success" },
  { playbook: "Revoke Session", action: "Forced Okta logout", actor: "Maya Chen", automated: false, time: "12m", status: "Success" },
  { playbook: "Quarantine File", action: "Hash-blocked on proxy-auto", actor: "Orchestrator", automated: true, time: "19m", status: "Success" },
  { playbook: "Escalate", action: "Paged SOC Lead", actor: "Priya Sharma", automated: false, time: "31m", status: "Failed" },
  { playbook: "Restore Service", action: "Redeployed web-app-01", actor: "Orchestrator", automated: true, time: "44m", status: "Success" },
];

export default function ResponseLogPage() {
  const ready = useDelayedReady(700);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <PageHeader title="Response Log" subtitle="Orchestrated countermeasures and playbook audit trail." />
      <FadeUp className="flex flex-1 flex-col gap-gap px-gut pb-10">
        <Stagger className="grid grid-cols-1 gap-gap sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <StatCard
              title="Responses Executed"
              target={38}
              sub="Today"
              pill={{ value: "+9", direction: "up", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Success Rate"
              target={97}
              suffix="%"
              sub="Playbook completions"
              pill={{ value: "+1.0%", direction: "up", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Mean Execution"
              target={1.2}
              decimals={1}
              suffix="s"
              sub="Trigger to applied"
              pill={{ value: "-0.3s", direction: "down", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Active Playbooks"
              target={9}
              sub="Versioned &amp; tested"
              loading={!ready}
            />
          </StaggerItem>
        </Stagger>

        <PanelCard
          title="Recent Responses"
          badge={
            <span className="text-[11px] text-text-faint">1,024 simulated</span>
          }
          loading={!ready}
          className="flex-[2]"
        >
          <ul className="space-y-1">
            {RESPONSES.map((r) => (
              <li
                key={`${r.playbook}-${r.time}`}
                className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.04]"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20">
                  <Zap className="size-4 text-amber-400" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-text-primary">
                    {r.playbook}
                    <span className="font-normal text-text-muted"> · {r.action}</span>
                  </p>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 text-[12px] text-text-muted">
                  {r.automated ? (
                    <>
                      <span className="text-[11px] italic text-text-faint">(automated)</span>
                      {r.actor}
                    </>
                  ) : (
                    <>
                      <AvatarChip name={r.actor} size="sm" />
                      {r.actor}
                    </>
                  )}
                </span>
                <span className="w-14 shrink-0 text-right">
                  <StatusChip tone={r.status === "Success" ? "good" : "bad"}>
                    {r.status}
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