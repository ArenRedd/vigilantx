"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
} from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Brain,
  ChevronRight,
  FlaskConical,
  Shield,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { GlassSelect } from "./glass-select";
import { Skeleton } from "@/components/ui-custom/Skeleton";
import { prefersReducedMotion } from "@/components/ui-custom/motion";
import { cn } from "@/lib/utils";
import { publishPipelineFocus, usePipelineFocus } from "@/lib/pipeline-focus";

type EventType = "detection" | "zyron" | "validation" | "response";

const EVENT_CONFIG: Record<EventType, { icon: LucideIcon; tint: string }> = {
  detection: { icon: Shield, tint: "text-accent-primary bg-accent-primary/12" },
  zyron: { icon: Brain, tint: "text-sky-400 bg-sky-400/12" },
  validation: { icon: FlaskConical, tint: "text-emerald-400 bg-emerald-400/12" },
  response: { icon: Zap, tint: "text-amber-400 bg-amber-400/12" },
};

type ActivityEvent = {
  id: string;
  type: EventType;
  title: string;
  meta: string;
};

const SEED: ActivityEvent[] = [
  { id: "e1", type: "zyron", title: "Zyron AI scored Alert #A-1042", meta: "Risk score: 87 · 2 mins ago" },
  { id: "e2", type: "validation", title: "Cyber Range validation started", meta: "Alert #A-1042 · in progress" },
  { id: "e3", type: "response", title: "Response executed: iptables rule applied", meta: "Alert #A-1039 · 8 mins ago" },
  { id: "e4", type: "detection", title: "SIEM ingested new telemetry batch", meta: "1,204 events · 12 mins ago" },
  { id: "e5", type: "validation", title: "Validation failed — response held", meta: "Alert #A-1035 · not exploitable" },
  { id: "e6", type: "detection", title: "IDS raised lateral-movement signal", meta: "Host 10.0.14.8 · 19 mins ago" },
  { id: "e7", type: "zyron", title: "Zyron re-scored Alert #A-1031", meta: "Risk score: 41 → 29 · 26 mins ago" },
];

/**
 * Live event generator — every tick produces a *distinct* event (unique id +
 * unique content: next alert counter, varied risk, varied event counts and
 * hosts). Never re-emits the same array. The push layer additionally dedupes by
 * id so a double-fire can never insert a duplicate row.
 */
const HOSTS = ["10.0.14.8", "10.0.31.2", "192.168.4.17", "172.16.8.93", "10.0.9.11", "192.168.2.6"];

type LiveTemplate = {
  type: EventType;
  build: (n: number) => { title: string; meta: string };
};

const LIVE_TEMPLATES: LiveTemplate[] = [
  {
    type: "detection",
    build: (n) => ({
      title: "SIEM ingested new telemetry batch",
      meta: `${1204 + n * 137} events · ${(n % 5) + 1} min ago`,
    }),
  },
  {
    type: "zyron",
    build: (n) => ({
      title: `Zyron AI scored Alert #A-11${40 + n}`,
      meta: `Risk score: ${52 + ((n * 7) % 45)} · just now`,
    }),
  },
  {
    type: "response",
    build: (n) => ({
      title: n % 3 === 0 ? "Response executed: host isolated" : "Response executed: firewall rule updated",
      meta: `Alert #A-11${41 + n} · just now`,
    }),
  },
  {
    type: "validation",
    build: (n) => ({
      title: n % 2 === 0 ? "Cyber Range validation passed" : "Cyber Range validation started",
      meta: `Alert #A-11${37 + n} · exploitability ${62 + ((n * 3) % 32)}%`,
    }),
  },
  {
    type: "detection",
    build: (n) => ({
      title: n % 2 === 0 ? "New C2 beacon signature matched" : "IDS raised lateral-movement signal",
      meta: `${HOSTS[n % HOSTS.length]} · ${(n % 4) + 1} sources`,
    }),
  },
  {
    type: "zyron",
    build: (n) => ({
      title: `Zyron re-scored Alert #A-11${38 + n}`,
      meta: `Risk score: ${(n % 6) + 2} → ${(n % 6) + 3}0 · ${(n % 9) + 2} min ago`,
    }),
  },
];

function nextLiveEvent(seq: number): ActivityEvent {
  const t = LIVE_TEMPLATES[seq % LIVE_TEMPLATES.length];
  const { title, meta } = t.build(seq);
  return { id: `live-${seq}-${t.type}`, type: t.type, title, meta };
}

export function ActivityPanel({
  sort,
  setSort,
  loading = false,
}: {
  sort: string;
  setSort: (v: string) => void;
  loading?: boolean;
}) {
  const [events, setEvents] = useState<ActivityEvent[]>(SEED);
  const tickRef = useRef(0);
  const focusedId = usePipelineFocus().id;
  const listRef = useRef<HTMLUListElement>(null);

  // When the map focuses an alert, bring its row into view + light it up.
  useEffect(() => {
    if (!focusedId) return;
    const row = listRef.current?.querySelector<HTMLElement>(`[data-alert-id="${focusedId}"]`);
    if (row) row.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
  }, [focusedId]);

  const pushRow = useCallback(() => {
    setEvents((prev) => {
      const row = nextLiveEvent(tickRef.current);
      tickRef.current += 1;
      // Dedupe by event id — never two rows with the same id in the list.
      if (prev.some((e) => e.id === row.id)) return prev;
      return [row, ...prev.slice(0, 18)];
    });
  }, []);

  useEffect(() => {
    const t = setInterval(pushRow, 9000);
    return () => clearInterval(t);
  }, [pushRow]);

  const sorted = [...events].sort((a, b) => {
    if (sort === "risk") {
      const r = /score[:\s]+(\d+)/.exec(a.meta)?.[1];
      const s = /score[:\s]+(\d+)/.exec(b.meta)?.[1];
      const av = r ? parseInt(r, 10) : 0;
      const bv = s ? parseInt(s, 10) : 0;
      return bv - av;
    }
    return 0; // newest first (default)
  });

  return (
    <section
      aria-label="Pipeline Activity"
      className="group relative isolate flex min-h-0 flex-1 flex-col overflow-hidden rounded-[14px] glass-surface"
    >
      {/* top glass highlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-b from-white/[0.12] to-transparent"
      />

      <div className="flex items-center justify-between gap-3 px-panel pt-5 pb-3">
        <h2 className="text-[16px] font-semibold text-text-primary">
          Pipeline Activity
        </h2>
        <div className="flex items-center gap-3">
          <Link
            href="/alerts"
            className="flex items-center gap-1 text-[12px] text-text-muted transition-colors hover:text-text-primary"
          >
            View all alerts
            <ArrowUpRight className="size-3.5" />
          </Link>
          <GlassSelect
            value={sort}
            onChange={setSort}
            className="w-32"
            options={[
              { value: "newest", label: "Sort: Newest" },
              { value: "risk", label: "Sort: Risk" },
            ]}
          />
        </div>
      </div>

      <div className="relative mx-panel mb-6 min-h-0 flex-1 overflow-y-auto pr-1">
        {loading ? (
          <ul className="space-y-2">
            {Array.from({ length: 7 }, (_, i) => (
              <li key={i} className="flex items-center gap-3 px-2 py-2">
                <Skeleton className="size-8 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-3/5" />
                  <Skeleton className="mt-1.5 h-3.5 w-2/5" />
                </div>
                <Skeleton className="h-3.5 w-10 shrink-0" />
              </li>
            ))}
          </ul>
        ) : events.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/[0.04] ring-1 ring-white/[0.05]">
              <Shield className="size-5 text-text-faint" />
            </span>
            <p className="text-[13px] font-medium text-text-muted">No activity yet</p>
            <p className="text-[12px] text-text-faint">
              New pipeline events will appear here as they stream in.
            </p>
          </div>
        ) : (
        <ul ref={listRef} className="space-y-2">
          <AnimatePresence initial={false}>
            {sorted.map((ev) => {
              const cfg = EVENT_CONFIG[ev.type];
              const Icon = cfg.icon;
              const alertMatch = /#(A-\d+)/.exec(`${ev.title} ${ev.meta}`)?.[1] ?? null;
              const isFocused = alertMatch != null && alertMatch === focusedId;
              return (
                <motion.li
                  key={ev.id}
                  layout={!prefersReducedMotion}
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  data-alert-id={alertMatch ?? undefined}
                  onClick={alertMatch ? () => publishPipelineFocus(alertMatch) : undefined}
                  className={cn(
                    "group/row flex items-center gap-3 rounded-lg px-2 py-2 transition-colors",
                    alertMatch ? "cursor-pointer hover:bg-white/[0.04]" : "cursor-default",
                    isFocused && "bg-accent-primary/10 ring-1 ring-accent-primary/25",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg",
                      cfg.tint,
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-text-primary">
                      {ev.title}
                    </p>
                    <p className="truncate text-[12px] text-text-muted">{ev.meta}</p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-text-faint transition-colors group-hover/row:text-text-muted" />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        )}
      </div>
    </section>
  );
}