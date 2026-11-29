"use client";

import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "./motion";

export type NavItem = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  /** When provided, the item renders as a link and clicking navigates. */
  href?: string;
};

/**
 * Navigation list with a sliding active indicator. The highlight pill uses a
 * shared layoutId so it physically glides from the old active item to the new
 * one (spring ~350 / ~30). Works vertically (sidebar) or horizontally (tab bar).
 * Items with an `href` render as Next.js links so clicking the sidebar navigates.
 */
export function AnimatedNavList({
  items,
  activeId,
  onSelect,
  orientation = "vertical",
  layoutId = "nav-pill",
  className,
  itemClassName,
  stagger = false,
  compact = false,
}: {
  items: NavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  orientation?: "vertical" | "horizontal";
  layoutId?: string;
  className?: string;
  itemClassName?: string;
  /** Stagger items in on first mount (40ms each). */
  stagger?: boolean;
  /** Icon-only mode: hide labels, center icons, tooltip on hover. */
  compact?: boolean;
}) {
  const horizontal = orientation === "horizontal";

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.04 } },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.25, ease: "easeOut" as const },
    },
  };

  return (
    <motion.ul
      role="list"
      variants={container}
      initial={stagger ? "hidden" : undefined}
      animate={stagger ? "visible" : undefined}
      className={cn(
        "m-0 flex list-none gap-1 p-0",
        horizontal ? "flex-row items-center" : "flex-col",
        className,
      )}
      aria-label="navigation"
    >
      {items.map((item) => {
        const active = item.id === activeId;
        const onClick = () => onSelect(item.id);

        const interactive = (
          <>
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                className="absolute inset-0 rounded-lg bg-white/[0.07] ring-1 ring-white/[0.05]"
              />
            )}
            <motion.span
              className={cn(
                "relative z-10 flex w-full items-center gap-2.5",
                horizontal && "w-auto gap-1.5",
                compact && "justify-center",
              )}
              animate={{
                scale: 1,
                opacity: active ? 1 : 0.7,
              }}
              initial={{ scale: active ? 0.96 : 1, opacity: 0.7 }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
            >
              {item.icon && (
                <span className={cn("shrink-0", horizontal && "size-4")}>
                  {item.icon}
                </span>
              )}
              {!compact && (
                <span
                  className={cn(
                    "text-[13px] whitespace-nowrap",
                    active ? "text-text-primary font-semibold" : "text-text-muted",
                  )}
                >
                  {item.label}
                </span>
              )}
              {item.badge && <span className="ml-auto">{item.badge}</span>}
            </motion.span>
          </>
        );

        const className = cn(
          "relative flex w-full cursor-pointer items-center rounded-lg outline-none select-none",
          {
            "w-auto px-3 py-1.5": horizontal,
            "px-3 py-2": !horizontal,
          },
          compact && "justify-center px-2",
          itemClassName,
        );

        return (
          <motion.li
            key={item.id}
            variants={itemVariants}
            className={cn(
              "flex",
              !horizontal && "w-full",
              compact && "group/item relative justify-center",
            )}
          >
            {item.href ? (
              <Link
                href={item.href}
                onClick={onClick}
                aria-current={active ? "page" : undefined}
                aria-label={compact ? item.label : undefined}
                className={className}
              >
                {interactive}
              </Link>
            ) : (
              <button
                type="button"
                onClick={onClick}
                aria-current={active ? "page" : undefined}
                aria-label={compact ? item.label : undefined}
                className={className}
              >
                {interactive}
              </button>
            )}
            {compact && (
              <span
                role="tooltip"
                className="pointer-events-none absolute top-1/2 left-full z-50 ml-2 -translate-y-1/2 rounded-md bg-bg-card px-2 py-1 text-[11px] font-semibold whitespace-nowrap text-text-primary opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.45)] ring-1 ring-white/[0.08] transition-opacity duration-150 select-none group-hover/item:opacity-100"
              >
                {item.label}
              </span>
            )}
          </motion.li>
        );
      })}
    </motion.ul>
  );
}