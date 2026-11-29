"use client";

import { Columns3, Download, List, SlidersHorizontal, X } from "lucide-react";
import { PrimaryButton } from "@/components/ui-custom/PrimaryButton";
import { cn } from "@/lib/utils";

export type ViewMode = "board" | "list";

export function AlertsToolbar({
  view,
  setView,
  onExport,
}: {
  view: ViewMode;
  setView: (v: ViewMode) => void;
  onExport: () => void;
}) {
  return (
    <div className="mx-gut mb-gap flex flex-wrap items-center justify-between gap-x-4 gap-y-2 glass-surface rounded-[14px] border border-white/[0.06] px-4 py-3">
      {/* Left: breadcrumb chips */}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] py-1 pr-2 pl-3 text-[12px] text-text-muted ring-1 ring-white/[0.06]"
        >
          Team is VigilantX Primary
          <button
            type="button"
            aria-label="Remove filter"
            className="flex size-3.5 items-center justify-center rounded-full text-text-faint transition hover:bg-white/[0.08] hover:text-text-primary active:scale-90"
          >
            <X className="size-3" />
          </button>
        </span>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] text-text-faint transition hover:bg-white/[0.04] hover:text-text-muted active:scale-[0.97]"
        >
          + Add filter
        </button>
        <button
          type="button"
          aria-label="Sort alerts"
          className="flex size-7 items-center justify-center rounded-lg text-text-muted transition hover:bg-white/[0.05] hover:text-text-primary active:scale-90"
        >
          <SlidersHorizontal className="size-3.5" />
        </button>
      </div>

      {/* Right: view toggle + export */}
      <div className="flex shrink-0 items-center gap-2">
        <div className="flex items-center rounded-lg bg-white/[0.04] p-0.5 ring-1 ring-white/[0.06]">
          <button
            type="button"
            aria-label="List view"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className={cn(
              "flex size-7 items-center justify-center rounded-md transition active:scale-90",
              view === "list"
                ? "bg-accent-primary text-white"
                : "text-text-muted hover:text-text-primary",
            )}
          >
            <List className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label="Board view"
            aria-pressed={view === "board"}
            onClick={() => setView("board")}
            className={cn(
              "flex size-7 items-center justify-center rounded-md transition active:scale-90",
              view === "board"
                ? "bg-accent-primary text-white"
                : "text-text-muted hover:text-text-primary",
            )}
          >
            <Columns3 className="size-3.5" />
          </button>
        </div>
        <PrimaryButton onClick={onExport}>
          <Download className="size-4" />
          Export
        </PrimaryButton>
      </div>
    </div>
  );
}