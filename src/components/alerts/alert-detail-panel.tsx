"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Binary,
  Bot,
  ChevronDown,
  Clock3,
  FileJson,
  FileText,
  FlaskConical,
  Info,
  MoreHorizontal,
  X,
} from "lucide-react";
import { AvatarChip } from "@/components/ui-custom/AvatarChip";
import { PrimaryButton } from "@/components/ui-custom/PrimaryButton";
import { SeverityDot, type SeverityLevel } from "@/components/ui-custom/SeverityDot";
import { Skeleton } from "@/components/ui-custom/Skeleton";
import { prefersReducedMotion } from "@/components/ui-custom/motion";
import { useToast } from "@/components/ui/toast";
import {
  ALERT_COLUMNS,
  SEED_EVIDENCE,
  SEED_HISTORY,
  severityForRisk,
  statusLevel,
  type Alert,
  type ColumnId,
  type EvidenceKind,
  type EvidenceFile,
  type HistoryEntry,
  type ScoreState,
} from "@/lib/alerts";
import { cn } from "@/lib/utils";

/**
 * Side slide-over alert detail. Spring slide-in (same config as the sidebar
 * nav indicator), translucent backdrop with blur, and staggered section reveal
 * that runs only after the panel settles. Closed via x, backdrop click, or Esc —
 * the exit reverses the same spring, so `AnimatePresence` keeps it mounted
 * through the animation.
 */

const PANEL_SPRING = { type: "spring", stiffness: 350, damping: 30 } as const;

const statusPillTint: Record<SeverityLevel, string> = {
  critical: "bg-accent-primary/10 text-accent-primary ring-accent-primary/25",
  medium: "bg-accent-warning/10 text-accent-warning ring-accent-warning/25",
  low: "bg-accent-success/10 text-accent-success ring-accent-success/25",
};

/** Colored status pill matching <SeverityDot>'s level-based tinting. */
function StatusPill({ status }: { status: ColumnId }) {
  const level = statusLevel(status);
  const label = ALERT_COLUMNS.find((c) => c.id === status)?.label ?? status;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1",
        statusPillTint[level],
      )}
    >
      <SeverityDot level={level} />
      {label}
    </span>
  );
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-6 items-center justify-center rounded-md bg-white/[0.05] ring-1 ring-white/[0.04]">
        {icon}
      </span>
      <span className="text-[11px] font-bold tracking-[0.14em] text-text-muted uppercase">
        {title}
      </span>
    </div>
  );
}

/** Summary row: muted caps label on the left, value right-aligned. */
function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-[10px] font-semibold tracking-[0.12em] whitespace-nowrap text-text-faint uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}

const evidenceIcon: Record<EvidenceKind, React.ReactNode> = {
  json: <FileJson className="size-3.5 text-accent-warning" />,
  pcap: <Binary className="size-3.5 text-accent-primary" />,
  text: <FileText className="size-3.5 text-sky-300" />,
};

function EvidenceRow({ file }: { file: EvidenceFile }) {
  return (
    <li className="flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.03]">
      {evidenceIcon[file.kind]}
      <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-text-primary">
        {file.name}
      </span>
      <span className="shrink-0 text-[10px] text-text-faint">{file.size}</span>
      <button
        type="button"
        aria-label={`More actions for ${file.name}`}
        className="flex size-5 shrink-0 items-center justify-center rounded text-text-faint transition hover:text-text-muted active:scale-90"
      >
        <MoreHorizontal className="size-3.5" />
      </button>
    </li>
  );
}

function HistoryRow({
  entry,
  index,
  baseDelay,
}: {
  entry: HistoryEntry;
  index: number;
  baseDelay: number;
}) {
  return (
    <motion.li
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.25,
        ease: "easeOut",
        delay: baseDelay + index * 0.05,
      }}
      className="flex items-start gap-2.5"
    >
      <div className="flex shrink-0 flex-col items-center self-stretch">
        {entry.automated ? (
          <span className="flex size-5 items-center justify-center rounded-full bg-white/[0.06] ring-1 ring-white/[0.06]">
            <Bot className="size-3 text-text-muted" />
          </span>
        ) : (
          <AvatarChip name={entry.actor} size="sm" className="size-5 text-[8px]" />
        )}
        <span className="mt-1 w-px flex-1 bg-gradient-to-b from-white/[0.08] to-transparent" />
      </div>
      <div className="min-w-0 pb-3 pt-0.5">
        <p className="flex flex-wrap items-center gap-x-1.5">
          <span className="text-[12px] font-semibold text-text-primary">{entry.actor}</span>
          {entry.automated && (
            <span className="text-[10px] italic text-text-faint">(automated)</span>
          )}
        </p>
        <p className="mt-0.5 text-[12px] leading-snug text-text-muted">{entry.action}</p>
        <p className="mt-0.5 font-mono text-[10px] text-text-faint">{entry.time}</p>
      </div>
    </motion.li>
  );
}

/** Reveal a section after the panel slide-in settles. */
function Section({
  delay,
  children,
}: {
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

export function AlertDetailPanel({
  alert,
  columnId,
  scoreState,
  onClose,
  onStatusChange,
  pending = false,
}: {
  alert: Alert | null;
  columnId: ColumnId | null;
  /** Live Zyron AI score state: drives the scoring skeleton, rationale, and
   *  "Scoring unavailable" fallback in the Risk Score row. */
  scoreState?: ScoreState;
  onClose: () => void;
  onStatusChange: (id: string, fromCol: ColumnId, toCol: ColumnId) => void;
  /** First-fetch skeleton: render panel chrome but skeleton content. */
  pending?: boolean;
}) {
  const open = !!alert;
  const { toast } = useToast();

  // Escape closes the panel; listener is only mounted while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Sections stagger in only after the panel has settled (~320ms).
  const summaryDelay = prefersReducedMotion ? 0 : 0.35;
  const evidenceDelay = summaryDelay + 0.07;
  const historyDelay = evidenceDelay + 0.07;

  return (
    <AnimatePresence>
      {open && alert && columnId && (
        <>
          {/* Backdrop */}
          <motion.div
            key="alert-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 cursor-pointer bg-black/50 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.aside
            key="alert-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`Alert ${alert.id} details`}
            initial={{ x: prefersReducedMotion ? 0 : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: prefersReducedMotion ? 0 : "100%" }}
            transition={PANEL_SPRING}
            className={cn(
              "fixed top-0 right-0 z-50 flex h-full w-full flex-col sm:w-[440px]",
              "border-l border-white/[0.08] bg-bg-card/85 backdrop-blur-2xl",
            )}
          >
            {/* top highlight */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-b from-white/[0.12] to-transparent"
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-5">
              <div>
                <h2 className="font-mono text-xl font-bold text-text-primary">{alert.id}</h2>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <StatusPill status={columnId} />
                  <PrimaryButton
                  className="h-7 gap-1 px-2.5 text-[11px]"
                  onClick={() => {
                    toast({
                      title: `Retest requested for ${alert.id}`,
                      description: "Queued in Cyber Range — verdict will refresh here.",
                    });
                  }}
                >
                  <FlaskConical className="size-3.5" />
                  Request Retest
                </PrimaryButton>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close alert details"
                onClick={onClose}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-text-muted transition hover:bg-white/[0.06] hover:text-text-primary active:scale-[0.97]"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="min-h-0 flex-1 overflow-y-auto">
              {pending ? (
                <div className="space-y-5 px-6 pt-2 pb-8">
                  <div>
                    <Skeleton className="mb-2 h-4 w-20" />
                    <Skeleton className="h-44 w-full rounded-xl" />
                  </div>
                  <div>
                    <Skeleton className="mb-2 h-4 w-24" />
                    <Skeleton className="h-32 w-full rounded-xl" />
                  </div>
                  <div>
                    <Skeleton className="mb-2 h-4 w-20" />
                    <Skeleton className="h-44 w-full rounded-xl" />
                  </div>
                </div>
              ) : (
                <div className="space-y-6 px-6 pb-8">
                  {/* Summary */}
                  <Section delay={summaryDelay}>
                <section className="flex flex-col gap-2">
                  <SectionHeader icon={<Info className="size-3.5 text-text-muted" />} title="Summary" />
                  <div className="mt-1.5 flex flex-col divide-y divide-white/[0.05] rounded-xl bg-white/[0.02] px-3.5 py-2 ring-1 ring-white/[0.05]">
                    <SummaryRow label="Status">
                      <label className="relative inline-flex items-center">
                        <select
                          aria-label="Alert status"
                          value={ALERT_COLUMNS.find((c) => c.id === columnId)?.label}
                          onChange={(e) => {
                            const next = ALERT_COLUMNS.find(
                              (c) => c.label === e.target.value,
                            )?.id;
                            if (next && next !== columnId) {
                              toast({
                                title: `${alert.id} moved to ${next}`,
                                tone: "success",
                              });
                              onStatusChange(alert.id, columnId, next);
                            }
                          }}
                          className="cursor-pointer appearance-none rounded-md bg-white/[0.06] py-1 pr-6 pl-2.5 text-[12px] font-semibold text-text-primary outline-none transition-colors hover:bg-white/[0.09] focus:bg-white/[0.09]"
                        >
                          {ALERT_COLUMNS.map((c) => (
                            <option key={c.id} value={c.label}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 size-3 text-text-faint" />
                      </label>
                    </SummaryRow>
                    <SummaryRow label="Asset">
                      <span className="font-mono text-[12px] text-text-primary">{alert.asset}</span>
                    </SummaryRow>
                    <SummaryRow label="Severity">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium capitalize text-text-primary">
                        <SeverityDot level={severityForRisk(alert.risk)} />
                        {severityForRisk(alert.risk)}
                      </span>
                    </SummaryRow>
                    <SummaryRow label="Risk Score">
                      {scoreState?.status === "scoring" ? (
                        <span className="inline-flex items-center gap-2">
                          <Skeleton className="h-4 w-10" />
                          <span className="text-[10px] text-text-faint italic">Scoring…</span>
                        </span>
                      ) : scoreState?.status === "error" ? (
                        <span className="text-[11px] text-text-faint italic">
                          Scoring unavailable
                        </span>
                      ) : (
                        <span className="flex flex-col items-end gap-0.5 text-right">
                          <span className="inline-flex items-baseline gap-1">
                            <span className="font-mono text-[13px] font-bold text-text-primary">
                              {scoreState?.riskScore ?? alert.risk}
                            </span>
                            <span className="text-[10px] text-text-faint">/ 100 · Zyron AI</span>
                          </span>
                          {scoreState?.status === "done" && scoreState.rationale && (
                            <span className="max-w-[260px] text-[10px] leading-snug text-text-muted italic">
                              {scoreState.rationale}
                            </span>
                          )}
                        </span>
                      )}
                    </SummaryRow>
                    <SummaryRow label="Assigned to">
                      <span className="inline-flex items-center gap-1.5">
                        <AvatarChip name={alert.assignee} size="sm" />
                        <span className="text-[12px] font-medium text-text-primary">
                          {alert.assignee}
                        </span>
                      </span>
                    </SummaryRow>
                    <SummaryRow label="Validation Result">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-warning/10 px-2 py-1 text-[11px] font-semibold text-accent-warning ring-1 ring-accent-warning/25">
                        <FlaskConical className="size-3.5" />
                        {alert.validation}
                      </span>
                    </SummaryRow>
                    <SummaryRow label="Fix Date">
                      <span className="font-mono text-[12px] text-text-primary">{alert.fixDate}</span>
                    </SummaryRow>
                  </div>
                </section>
              </Section>

              {/* Evidence */}
              <Section delay={evidenceDelay}>
                <section className="flex flex-col gap-2">
                  <SectionHeader icon={<FileText className="size-3.5 text-text-muted" />} title="Evidence" />
                  <ul className="mt-1.5 flex flex-col rounded-xl bg-white/[0.02] p-1.5 ring-1 ring-white/[0.05]">
                    {SEED_EVIDENCE.map((file) => (
                      <EvidenceRow key={file.name} file={file} />
                    ))}
                  </ul>
                </section>
              </Section>

              {/* History */}
              <Section delay={historyDelay}>
                <section className="flex flex-col gap-2">
                  <SectionHeader icon={<Clock3 className="size-3.5 text-text-muted" />} title="History" />
                  <ul className="mt-2 flex flex-col">
                    {SEED_HISTORY.map((entry, i) => (
                      <HistoryRow key={`${entry.actor}-${entry.time}`} entry={entry} index={i} baseDelay={historyDelay + 0.08} />
                    ))}
                  </ul>
                </section>
              </Section>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}