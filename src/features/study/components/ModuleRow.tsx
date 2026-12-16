"use client";

import { Check, ChevronRight, Clock } from "lucide-react";
import type { Module } from "@/content/model/section";
import type { ModuleStatus } from "@/features/progress";
import { Badge } from "@/shared/ui/Badge";
import { cn } from "@/shared/lib/cn";

interface ModuleRowProps {
  module: Module;
  status: ModuleStatus;
  onSelect: () => void;
}

/**
 * Single dense module card — progress indicator LEFT, title + summary,
 * read-time + level badge + chevron RIGHT.
 */
export function ModuleRow({ module, status, onSelect }: ModuleRowProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group flex w-full items-start gap-3.5 rounded-xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] px-4 py-3 text-left shadow-[var(--ifr-shadow-card)] transition-all duration-150",
        "hover:-translate-y-0.5 hover:border-[var(--ifr-accent)]/50 hover:shadow-[var(--ifr-shadow-card-hover)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifr-focus-ring)]",
        status === "completed" && "border-[var(--ifr-success)]/30 bg-[var(--ifr-surface)]",
      )}
    >
      <StatusDot status={status} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            className={cn(
              "text-sm font-semibold leading-snug",
              status === "completed"
                ? "text-[var(--ifr-text-muted)]"
                : "text-[var(--ifr-text)] group-hover:text-[var(--ifr-accent)]",
            )}
          >
            {module.title}
          </h3>
          <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium tabular-nums text-[var(--ifr-text-muted)]">
            <Clock size={11} aria-hidden="true" />
            {module.estReadingMinutes}m
            <Badge variant={module.level} className="ml-0.5 text-[10px]">
              {module.level}
            </Badge>
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ifr-text-muted)]">
          {module.summary}
        </p>
      </div>
      <ChevronRight
        size={16}
        aria-hidden="true"
        className="mt-1 shrink-0 text-[var(--ifr-text-muted)]/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--ifr-accent)]"
      />
    </button>
  );
}

function StatusDot({ status }: { status: ModuleStatus }) {
  return (
    <span
      className={cn(
        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
        status === "completed" &&
          "border-[var(--ifr-success)] bg-[var(--ifr-success)] text-white",
        status === "in-progress" &&
          "border-[var(--ifr-accent)] bg-[var(--ifr-accent-soft)]",
        status === "not-started" && "border-[var(--ifr-border)] bg-transparent",
      )}
      aria-hidden="true"
    >
      {status === "completed" && <Check size={12} strokeWidth={3} />}
      {status === "in-progress" && (
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--ifr-accent)]" />
      )}
    </span>
  );
}
