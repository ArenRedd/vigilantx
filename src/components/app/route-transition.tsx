"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import { usePathname } from "next/navigation";
import { prefersReducedMotion } from "@/components/ui-custom/motion";

const variants: Variants = {
  enter: { opacity: 1, y: 0 },
  exit: prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: -8 },
  initial: prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 8 },
};

/**
 * Wraps per-route page content. On every route change the content fades in with
 * a slight upward slide (exit in reverse), keyed by pathname so navigation
 * triggers the transition.
 */
export function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        variants={variants}
        initial="initial"
        animate="enter"
        exit="exit"
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="flex min-h-full flex-1 flex-col"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}