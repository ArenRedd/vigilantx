"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "./motion";

export type GlowCardVariant = "glass" | "solid";

/**
 * Base card primitive. "glass" uses translucent bg + backdrop blur so the
 * warm rust glow shows through. "solid" is a flat dark fill for dense panels
 * (tables). Both get a soft bottom shadow and subtle inner glow on hover.
 */
export function GlowCard({
  variant = "glass",
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  variant?: GlowCardVariant;
}) {
  return (
    <motion.div
      whileHover={{
        scale: prefersReducedMotion ? 1 : 1.01,
        filter: "brightness(1.04)",
      }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className={cn(
        "group relative isolate overflow-hidden rounded-[14px]",
        variant === "solid"
          ? "bg-bg-card shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
          : "glass-surface",
        className,
      )}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {/* Top inner glass highlight: light edge catching the surface */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-b from-white/[0.12] to-transparent"
      />
      {/* Subtle rust inner glow on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(232,68,44,0.10), transparent 60%)",
        }}
      />
      <div className="relative">{children}</div>
    </motion.div>
  );
}
