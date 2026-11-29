"use client";

import { Shield } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { PanelCard } from "@/components/app/panel-card";
import { StatusChip } from "@/components/app/status-chip";
import { FadeUp, Stagger, StaggerItem } from "@/components/ui-custom/motion";
import { useDelayedReady } from "@/hooks/use-delayed-ready";

type Rule = {
  name: string;
  tech: string;
  status: "Enabled" | "Staged" | "Disabled";
  matches: string;
};

const RULES: Rule[] = [
  { name: "Credential Stuffing Guard", tech: "T1110", status: "Enabled", matches: "1,204" },
  { name: "C2 Beacon Pattern", tech: "T1071", status: "Enabled", matches: "891" },
  { name: "DNS Tunneling", tech: "T1071.004", status: "Enabled", matches: "402" },
  { name: "Suspicious Child Process", tech: "T1059", status: "Enabled", matches: "226" },
  { name: "Privilege Escalation Kit", tech: "T1068", status: "Staged", matches: "—" },
  { name: "Persistence via Registry", tech: "T1547", status: "Disabled", matches: "—" },
];

export default function DetectionPage() {
  const ready = useDelayedReady(700);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <PageHeader title="Threat Detection" subtitle="Detection rules and match volume." />
      <FadeUp className="flex flex-1 flex-col gap-gap px-gut pb-10">
        <Stagger className="grid grid-cols-1 gap-gap sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <StatCard
              title="Active Rules"
              target={47}
              sub="Across all surfaces"
              pill={{ value: "+3", direction: "up", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Rule Matches / min"
              target={612}
              sub="Before Zyron scoring"
              pill={{ value: "-8.0%", direction: "down", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Signature Coverage"
              target={89}
              suffix="%"
              sub="MITRE ATT&CK mapped"
              pill={{ value: "+1.2%", direction: "up", tone: "good" }}
              loading={!ready}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Staged Rules"
              target={6}
              sub="Waiting for review"
              loading={!ready}
            />
          </StaggerItem>
        </Stagger>

        <PanelCard
          title="Detection Rules"
          badge={
            <span className="text-[11px] text-text-faint">7d window</span>
          }
          loading={!ready}
          className="flex-[2]"
        >
          <ul className="space-y-1">
            {RULES.map((r) => (
              <li
                key={r.name}
                className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.04]"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] ring-1 ring-white/[0.05]">
                  <Shield className="size-4 text-text-muted" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-text-primary">
                  {r.name}
                </span>
                <span className="w-16 shrink-0 font-mono text-[11px] text-text-faint">
                  {r.tech}
                </span>
                <span className="w-14 shrink-0 text-right font-mono text-[12px] text-text-muted">
                  {r.matches}
                </span>
                <span className="w-24 shrink-0 text-right">
                  <StatusChip tone={r.status === "Enabled" ? "good" : r.status === "Staged" ? "warn" : "muted"}>
                    {r.status}
                  </StatusChip>
                </span>
              </li>
            ))}
          </ul>
        </PanelCard>
      </FadeUp>
    </div>
  );
}