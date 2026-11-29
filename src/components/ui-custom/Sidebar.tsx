"use client";

import { motion } from "framer-motion";
import { BookOpen, ChevronDown, Plus, ShieldCheck } from "lucide-react";
import { AnimatedNavList } from "./AnimatedNavList";
import { AvatarChip } from "./AvatarChip";
import { PrimaryButton } from "./PrimaryButton";
import { IconSquareButton } from "./IconSquareButton";
import { NAV_ITEMS } from "@/lib/navigation";
import { useActiveRoute } from "@/hooks/use-active-route";
import { useIsCompact } from "@/hooks/use-is-compact";
import { prefersReducedMotion } from "./motion";
import { cn } from "@/lib/utils";

/**
 * Persistent app sidebar. Glass treatment (translucent + blur) over the rust
 * glow, wordmark, primary CTA row, sliding-indicator nav, help/docs and a user
 * profile row pinned to the bottom.
 *
 * Below lg (1024px) it collapses to an icon-only rail with a spring width
 * animation; nav labels hide and appear as hover tooltips.
 */
export function Sidebar({ className }: { className?: string }) {
  const { activeId, setActiveId } = useActiveRoute();
  const compact = useIsCompact();

  return (
    <motion.aside
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, x: -24 }
      }
      animate={{ opacity: 1, x: 0, width: compact ? 68 : 268 }}
      transition={
        compact
          ? { type: "spring", stiffness: 350, damping: 30 }
          : { duration: 0.35, ease: "easeOut" }
      }
      aria-label="Primary"
      className={cn(
        "glass-surface relative z-10 flex h-full shrink-0 flex-col",
        compact ? "items-center px-2" : "px-0",
        className,
      )}
    >
      {/* Top glass edge highlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-b from-white/[0.12] to-transparent"
      />

      {/* Wordmark */}
      <div
        className={cn(
          "flex h-[52px] items-center gap-2.5 pt-5",
          compact ? "w-full justify-center py-3" : "px-5 pt-5",
        )}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-primary/15 ring-1 ring-accent-primary/30">
          <ShieldCheck className="size-4 text-accent-primary" />
        </span>
        {!compact && (
          <span className="text-[13px] font-bold tracking-[0.18em] text-text-primary uppercase">
            Vigilant
            <span className="text-accent-primary"> · X</span>
          </span>
        )}
      </div>

      {/* Primary CTA row */}
      <div
        className={cn(
          "flex items-center gap-2",
          compact ? "mt-5 justify-center" : "mt-5 px-4",
        )}
      >
        {!compact && <PrimaryButton className="flex-1">New Simulation</PrimaryButton>}
        <IconSquareButton title="New Simulation" aria-label="New Simulation">
          <Plus className="size-4" />
        </IconSquareButton>
        {!compact && (
          <IconSquareButton aria-label="Quick add">
            <Plus className="size-4" />
          </IconSquareButton>
        )}
      </div>

      {/* Nav */}
      <nav className={cn("mt-6", compact ? "w-full px-1" : "px-3")}>
        <AnimatedNavList
          items={NAV_ITEMS}
          activeId={activeId}
          onSelect={setActiveId}
          layoutId="sidebar-pill"
          stagger
          compact={compact}
        />
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom block */}
      <div className={cn("flex flex-col gap-4 pb-5", compact ? "w-full items-center px-1" : "px-4")}>
        <a
          href="#"
          title="Help & Docs"
          aria-label="Help & Docs"
          className={cn(
            "flex items-center gap-2.5 text-[13px] text-text-muted transition-colors hover:text-text-primary",
            compact ? "justify-center px-1" : "px-1",
          )}
        >
          <BookOpen className="size-4 shrink-0" />
          {!compact && "Help &amp; Docs"}
        </a>

        <div
          className={cn(
            "flex items-center gap-3 rounded-xl bg-white/[0.03] ring-1 ring-white/[0.05]",
            compact ? "justify-center p-2" : "p-3",
          )}
        >
          <AvatarChip name="Maya Chen" />
          {!compact && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-text-primary">
                  Maya Chen
                </p>
                <p className="truncate text-[11px] text-text-muted">
                  @maya · SOC Lead
                </p>
              </div>
              <ChevronDown className="size-4 shrink-0 text-text-faint" />
            </>
          )}
        </div>
      </div>
    </motion.aside>
  );
}