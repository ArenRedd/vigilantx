"use client";

import { useState } from "react";
import { Plus, Search, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/ui-custom/AppShell";
import { Sidebar } from "@/components/ui-custom/Sidebar";
import { GlowCard } from "@/components/ui-custom/GlowCard";
import { StatPill } from "@/components/ui-custom/StatPill";
import { SeverityDot } from "@/components/ui-custom/SeverityDot";
import { PrimaryButton } from "@/components/ui-custom/PrimaryButton";
import { IconSquareButton } from "@/components/ui-custom/IconSquareButton";
import { AvatarChip } from "@/components/ui-custom/AvatarChip";
import { AnimatedNavList, type NavItem } from "@/components/ui-custom/AnimatedNavList";
import { CountUp, FadeUp, Stagger, StaggerItem } from "@/components/ui-custom/motion";

const FILTER_ITEMS: NavItem[] = [
  { id: "open", label: "Open" },
  { id: "triaged", label: "Triaged" },
  { id: "progress", label: "In Progress" },
];

const NAV_DEMO: NavItem[] = [
  { id: "overview", label: "Overview", icon: <span className="text-rose-500">●</span> },
  { id: "threats", label: "Threats", icon: <span className="text-sky-500">●</span> },
  { id: "team", label: "Team", icon: <span className="text-emerald-500">●</span> },
];

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[18px] font-semibold text-text-primary">{children}</h2>
  );
}

function SubLabel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={`text-[12px] text-text-muted ${className}`}>{children}</p>;
}

export default function DesignSystemPage() {
  const [filter, setFilter] = useState("open");
  const [navDemo, setNavDemo] = useState("overview");

  return (
    <AppShell sidebar={<Sidebar />}>
      <div className="mx-auto w-full max-w-5xl flex-1 space-y-10 px-8 py-10">
        <FadeUp>
          <header className="flex items-end justify-between">
            <div>
              <SubLabel>Design System · Foundations</SubLabel>
              <h1 className="text-[28px] font-semibold tracking-tight text-text-primary">
                VigilantX Command UI
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <IconSquareButton aria-label="Add">
                <Plus className="size-4" />
              </IconSquareButton>
              <PrimaryButton>
                <ShieldCheck className="size-4" />
                Deploy Response
              </PrimaryButton>
            </div>
          </header>
        </FadeUp>

        {/* Glass vs Solid */}
        <section className="space-y-3">
          <SectionTitle>Glass vs Solid Cards</SectionTitle>
          <SubLabel>
            Same content, rendered over the rust glow. Glass is translucent with
            backdrop blur so the glow shows through; solid is a flat fill.
          </SubLabel>
          <div className="grid grid-cols-2 gap-5">
            <GlowCard variant="glass" className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <SubLabel>Threat Level</SubLabel>
                  <div className="mt-1 flex items-center gap-2 text-[32px] font-bold text-text-primary">
                    <CountUp target={387} />{" "}
                    <SeverityDot level="critical" pulse />
                  </div>
                </div>
                <StatPill value="12.4%" direction="down" tone="bad" />
              </div>
              <SubLabel className="mt-3">
                Elevated network intrusion attempts detected across
                perimeter nodes.
              </SubLabel>
            </GlowCard>

            <GlowCard variant="solid" className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <SubLabel>Resolved</SubLabel>
                  <div className="mt-1 flex items-center gap-2 text-[32px] font-bold text-text-primary">
                    <CountUp target={1204} />{" "}
                    <SeverityDot level="low" />
                  </div>
                </div>
                <StatPill value="8.1%" direction="up" tone="good" />
              </div>
              <SubLabel className="mt-3">
                Incidents closed in the last 24h by the on-call
                operations team.
              </SubLabel>
            </GlowCard>
          </div>
        </section>

        {/* KPI grid with stagger */}
        <section className="space-y-3">
          <SectionTitle>KPI Big Numbers · Stagger + Count-up</SectionTitle>
          <SubLabel>
            Cards assemble one-by-one and numbers tween from zero on load.
          </SubLabel>
          <Stagger className="grid grid-cols-4 gap-5">
            {[
              { label: "Active Alerts", value: 42, delta: "up", tone: "bad" as const, dir: "down" as const },
              { label: "Mean Triage", value: 3.4, delta: "down", tone: "good" as const, dir: "down" as const, decimals: 1 },
              { label: "Coverage", value: 96, suffix: "%", delta: "up", tone: "good" as const, dir: "up" as const },
              { label: "Open Incidents", value: 17, delta: "down", tone: "good" as const, dir: "up" as const },
            ].map((kpi) => (
              <StaggerItem key={kpi.label}>
                <GlowCard className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-text-muted">
                      {kpi.label}
                    </span>
                  </div>
                  <div className="mt-2 text-[34px] font-bold text-text-primary">
                    <CountUp
                      target={kpi.value}
                      suffix={kpi.suffix ?? ""}
                      decimals={kpi.decimals ?? 0}
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <StatPill
                      value={kpi.delta}
                      direction={kpi.dir}
                      tone={kpi.tone}
                    />
                  </div>
                </GlowCard>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        {/* Severity dots */}
        <section className="space-y-3">
          <SectionTitle>Severity Dots</SectionTitle>
          <GlowCard className="flex items-center gap-6 p-5">
            <span className="flex items-center gap-2 text-[13px] text-text-muted">
              <SeverityDot level="critical" pulse /> Critical
            </span>
            <span className="flex items-center gap-2 text-[13px] text-text-muted">
              <SeverityDot level="medium" /> Medium
            </span>
            <span className="flex items-center gap-2 text-[13px] text-text-muted">
              <SeverityDot level="low" /> Low / Resolved
            </span>
          </GlowCard>
        </section>

        {/* Stat pills */}
        <section className="space-y-3">
          <SectionTitle>Stat Pills</SectionTitle>
          <GlowCard className="flex flex-wrap items-center gap-4 p-5">
            <StatPill value="+12.4%" direction="up" tone="good" />
            <StatPill value="-4.2%" direction="down" tone="good" />
            <StatPill value="+31.0%" direction="up" tone="bad" />
            <StatPill value="-9.6%" direction="down" tone="bad" />
            <StatPill value="0.0%" direction="flat" />
          </GlowCard>
        </section>

        {/* Avatars */}
        <section className="space-y-3">
          <SectionTitle>Assignee Avatars</SectionTitle>
          <GlowCard className="flex items-center gap-4 p-5">
            <AvatarChip name="Maya Chen" />
            <AvatarChip name="Diego Ortiz" />
            <AvatarChip name="Priya Sharma" />
            <AvatarChip name="Jon Bell" size="lg" />
            <AvatarChip name="Aiko Tanaka" size="sm" />
          </GlowCard>
        </section>

        {/* Buttons */}
        <section className="space-y-3">
          <SectionTitle>Buttons</SectionTitle>
          <GlowCard className="flex flex-wrap items-center gap-4 p-5">
            <PrimaryButton>Primary CTA</PrimaryButton>
            <PrimaryButton disabled>Disabled</PrimaryButton>
            <IconSquareButton aria-label="Add">
              <Plus className="size-4" />
            </IconSquareButton>
            <IconSquareButton aria-label="Search">
              <Search className="size-4" />
            </IconSquareButton>
          </GlowCard>
        </section>

        {/* Animated nav demo */}
        <section className="space-y-3">
          <SectionTitle>Sliding Nav Indicator</SectionTitle>
          <SubLabel>
            Horizontal tab bar (reusable pattern) — the highlight glides between
            items on click.
          </SubLabel>
          <GlowCard className="p-5">
            <AnimatedNavList
              items={FILTER_ITEMS}
              activeId={filter}
              onSelect={setFilter}
              orientation="horizontal"
              layoutId="filter-pill"
              className="justify-start rounded-lg bg-white/[0.03] p-1"
            />
          </GlowCard>

          <GlowCard className="mt-4 flex items-center gap-8 p-5">
            <div className="w-44">
              <AnimatedNavList
                items={NAV_DEMO}
                activeId={navDemo}
                onSelect={setNavDemo}
                orientation="vertical"
                layoutId="nav-demo-pill"
              />
            </div>
            <div className="text-[13px] text-text-muted">
              Active:{" "}
              <span className="font-semibold text-text-primary">
                {navDemo}
              </span>
            </div>
          </GlowCard>
        </section>
      </div>
    </AppShell>
  );
}
