"use client";

import { cn } from "@/lib/utils";

const AVATAR_PALETTE = [
  "bg-orange-800/70",
  "bg-red-800/70",
  "bg-emerald-800/70",
  "bg-sky-800/70",
  "bg-violet-800/70",
  "bg-amber-700/70",
  "bg-rose-800/70",
  "bg-teal-800/70",
];

/** Deterministic index (per user) into the palette so colors stay stable. */
function colorForName(name: string): string {
  const hash = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

function initialsForName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Small colored circular initials badge; color auto-generated per user. */
export function AvatarChip({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      title={name}
      className={cn(
        "inline-flex items-center justify-center rounded-full font-bold text-white select-none",
        colorForName(name),
        size === "sm" && "size-6 text-[10px]",
        size === "md" && "size-7 text-[11px]",
        size === "lg" && "size-9 text-sm",
        className,
      )}
    >
      {initialsForName(name)}
    </span>
  );
}
