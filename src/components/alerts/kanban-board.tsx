"use client";

import { useRef } from "react";
import { motion, type PanInfo } from "framer-motion";
import { Inbox } from "lucide-react";
import {
  ALERT_COLUMNS,
  type Alert,
  type AlertsMap,
  type ColumnId,
} from "@/lib/alerts";
import { AlertCard } from "./alert-card";
import { Skeleton } from "@/components/ui-custom/Skeleton";
import { prefersReducedMotion } from "@/components/ui-custom/motion";
import { cn } from "@/lib/utils";

function columnFromPoint(
  point: { x: number; y: number },
  rects: Record<string, DOMRect>,
): ColumnId | null {
  for (const [id, rect] of Object.entries(rects)) {
    if (
      point.x >= rect.left &&
      point.x <= rect.right &&
      point.y >= rect.top &&
      point.y <= rect.bottom
    ) {
      return id as ColumnId;
    }
  }
  return null;
}

export function KanbanBoard({
  alerts,
  onMoveCard,
  onSelectAlert,
  selectedAlertId,
  loading = false,
}: {
  alerts: AlertsMap;
  onMoveCard: (cardId: string, fromCol: ColumnId, toCol: ColumnId) => void;
  onSelectAlert: (id: string) => void;
  selectedAlertId: string | null;
  /** First-fetch skeleton columns. */
  loading?: boolean;
}) {
  const colRefs = useRef<Record<string, HTMLElement | null>>({});
  const rects = useRef<Record<string, DOMRect>>({});

  const measureRects = () => {
    for (const col of ALERT_COLUMNS) {
      const el = colRefs.current[col.id];
      if (el) rects.current[col.id] = el.getBoundingClientRect();
    }
  };

  const handleDrop = (cardId: string, fromCol: string, info: PanInfo) => {
    measureRects();
    const to = columnFromPoint(info.point, rects.current);
    if (!to || to === fromCol) return;
    onMoveCard(cardId, fromCol as ColumnId, to);
  };

  return (
    <div
      className="flex h-full gap-4 overflow-x-auto px-8 pb-8 pt-4 snap-x snap-mandatory"
      onScroll={measureRects}
    >
      {loading
        ? ALERT_COLUMNS.map((col) => (
            <div
              key={col.id}
              className="flex h-full w-[272px] shrink-0 flex-col rounded-[14px] bg-white/[0.018] ring-1 ring-white/[0.04] snap-start"
            >
              <div className="flex items-center gap-2 px-3.5 pt-3 pb-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="size-5 rounded-full" />
              </div>
              <div className="flex flex-col gap-2.5 p-2.5">
                {Array.from({ length: 2 }, (_, i) => (
                  <Skeleton key={i} className="h-[108px] w-full rounded-xl" />
                ))}
              </div>
            </div>
          ))
        : ALERT_COLUMNS.map((col, i) => {
            const items: Alert[] = alerts[col.id];
            const count = items.length;

            return (
              <motion.div
                key={col.id}
                ref={(el) => {
                  colRefs.current[col.id] = el;
                }}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: "easeOut", delay: 0.05 + i * 0.06 }}
                className={cn(
                  "flex h-full w-[272px] shrink-0 flex-col rounded-[14px]",
                  "bg-white/[0.018] ring-1 ring-white/[0.04] snap-start",
                )}
              >
                {/* Column header */}
                <div className="flex items-center gap-2 px-3.5 pt-3 pb-2">
                  <span className="text-[13px] font-semibold text-text-muted">
                    {col.label}
                  </span>
                  <motion.span
                    key={count}
                    initial={{ scale: 1.35, opacity: 0.5 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 22 }}
                    className="rounded-full bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-semibold text-text-muted ring-1 ring-white/[0.05]"
                  >
                    {count}
                  </motion.span>
                </div>

                {/* Cards */}
                <div className="flex min-h-[240px] flex-1 flex-col gap-2.5 overflow-y-auto p-2.5">
                  {items.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.07] px-4 py-8 text-center">
                      <Inbox className="size-5 text-text-faint" />
                      <p className="mt-2 text-[11px] leading-snug text-text-faint">
                        No alerts in this stage
                      </p>
                    </div>
                  ) : (
                    items.map((alert) => (
                      <AlertCard
                        key={alert.id}
                        alert={alert}
                        columnId={col.id}
                        selected={selectedAlertId === alert.id}
                        onDrop={handleDrop}
                        onSelect={onSelectAlert}
                      />
                    ))
                  )}
                </div>
              </motion.div>
            );
          })}
    </div>
  );
}