"use client";

import { useRef } from "react";
import { motion, type PanInfo } from "framer-motion";
import { CalendarDays, MoreHorizontal } from "lucide-react";
import { AvatarChip } from "@/components/ui-custom/AvatarChip";
import { SeverityDot } from "@/components/ui-custom/SeverityDot";
import { severityForRisk, type Alert } from "@/lib/alerts";
import { prefersReducedMotion } from "@/components/ui-custom/motion";
import { cn } from "@/lib/utils";

/**
 * Glass alert card. Draggable between columns. Shared `layoutId` per card means
 * when it re-parents into another column on drop, framer-motion animates the
 * flight across the board instead of snapping. Other cards reflow via `layout`.
 */
export function AlertCard({
  alert,
  columnId,
  draggable = true,
  layoutIdPrefix = "",
  selected = false,
  onDrop,
  onSelect,
}: {
  alert: Alert;
  columnId: string;
  draggable?: boolean;
  layoutIdPrefix?: string;
  selected?: boolean;
  onDrop: (id: string, fromCol: string, info: PanInfo) => void;
  onSelect: (id: string) => void;
}) {
  const didDrag = useRef(false);

  return (
    <motion.div
      layoutId={`${layoutIdPrefix}${alert.id}`}
      layout
      drag={draggable && !prefersReducedMotion}
      dragSnapToOrigin
      dragElastic={0.12}
      dragTransition={{ bounceStiffness: 500, bounceDamping: 25 }}
      whileDrag={{ scale: 1.03, boxShadow: "0 24px 48px rgba(0,0,0,0.55)", zIndex: 40 }}
      onDragStart={() => {
        didDrag.current = false;
      }}
      onDragEnd={(_, info) => {
        didDrag.current =
          Math.abs(info.offset.x) + Math.abs(info.offset.y) > 6;
        onDrop(alert.id, columnId, info);
      }}
      onClick={() => {
        if (!didDrag.current) onSelect(alert.id);
      }}
      className={cn(
        "group relative isolate cursor-grab select-none rounded-xl glass-surface p-3.5 transition-colors",
        "hover:ring-1 hover:ring-white/[0.1] active:cursor-grabbing",
        selected && "ring-1 ring-accent-primary/50",
        draggable && "touch-none",
      )}
    >
      {/* top highlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-b from-white/[0.1] to-transparent"
      />

      {/* Top row: severity + id + overflow menu */}
      <div className="flex items-center gap-2">
        <SeverityDot level={severityForRisk(alert.risk)} />
        <span className="font-mono text-[12px] font-semibold text-text-primary">
          {alert.id}
        </span>
        <span
          className="ml-auto text-text-faint transition-colors group-hover:text-text-muted"
          aria-hidden
        >
          <MoreHorizontal className="size-4" />
        </span>
      </div>

      {/* Asset + score */}
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <span className="truncate text-[13px] font-medium text-text-primary">
          {alert.asset}
        </span>
        <span className="shrink-0 rounded-md bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-accent-primary">
          {alert.risk}
        </span>
      </div>

      {/* Date */}
      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-text-faint">
        <CalendarDays className="size-3" />
        {alert.date}
      </div>

      {alert.note && (
        <p className="mt-2 rounded-md bg-accent-success/10 px-2 py-1 text-[11px] leading-snug text-accent-success">
          {alert.note}
        </p>
      )}

      {/* Assignee */}
      <div className="mt-2.5 flex justify-end">
        <AvatarChip name={alert.assignee} size="sm" />
      </div>
    </motion.div>
  );
}