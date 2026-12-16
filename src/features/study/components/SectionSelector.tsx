"use client";

import type { Section } from "@/content/model/section";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { cn } from "@/shared/lib/cn";

interface SectionSelectorProps {
  sections: Section[];
  selectedSectionId: string;
  onSelectSection: (sectionId: string) => void;
  getCompletionStats: (
    sectionId: string,
    modules: Section["modules"]
  ) => { completed: number; total: number };
}

export function SectionSelector({
  sections,
  selectedSectionId,
  onSelectSection,
  getCompletionStats,
}: SectionSelectorProps) {
  return (
    <div className="mb-6">
      {/* Mobile: horizontal scrollable pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 md:hidden">
        {sections.map((section) => {
          const isSelected = section.sectionId === selectedSectionId;
          const stats = getCompletionStats(section.sectionId, section.modules);
          return (
            <button
              key={section.sectionId}
              type="button"
              onClick={() => onSelectSection(section.sectionId)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all",
                isSelected
                  ? "border-[var(--ifr-cta-bg)] bg-[var(--ifr-cta-bg)] text-[var(--ifr-cta-fg)] shadow-[var(--ifr-shadow-card)]"
                  : "border-[var(--ifr-border)] bg-[var(--ifr-surface)] text-[var(--ifr-text)] hover:border-[var(--ifr-accent)]/50"
              )}
            >
              <span className="truncate">{section.sectionTitle}</span>
              <span
                className={cn(
                  "shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums",
                  isSelected
                    ? "bg-white/20 text-white"
                    : "bg-[var(--ifr-surface-muted)] text-[var(--ifr-text-muted)]"
                )}
              >
                {stats.completed}/{stats.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop: elevated cards with progress strip */}
      <div className="hidden gap-3 md:grid md:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => {
          const isSelected = section.sectionId === selectedSectionId;
          const stats = getCompletionStats(section.sectionId, section.modules);
          const isComplete = stats.completed === stats.total && stats.total > 0;
          const pct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
          return (
            <button
              key={section.sectionId}
              type="button"
              onClick={() => onSelectSection(section.sectionId)}
              className={cn(
                "group flex min-w-[200px] flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifr-focus-ring)]",
                isSelected
                  ? "border-[var(--ifr-accent)] border-l-4 border-l-[var(--ifr-accent)] bg-[var(--ifr-accent-soft)] shadow-[var(--ifr-shadow-card-hover)]"
                  : "border-[var(--ifr-border)] bg-[var(--ifr-surface)] shadow-[var(--ifr-shadow-card)] hover:-translate-y-0.5 hover:border-[var(--ifr-accent)]/50 hover:shadow-[var(--ifr-shadow-card-hover)]"
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3
                    className={cn(
                      "text-sm font-semibold leading-snug",
                      isSelected
                        ? "text-[var(--ifr-accent)]"
                        : "text-[var(--ifr-text)] group-hover:text-[var(--ifr-accent)]"
                    )}
                  >
                    {section.sectionTitle}
                  </h3>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums",
                      isComplete
                        ? "bg-[var(--ifr-success-soft)] text-[var(--ifr-success)]"
                        : isSelected
                          ? "bg-[var(--ifr-surface)] text-[var(--ifr-accent)]"
                          : "bg-[var(--ifr-surface-muted)] text-[var(--ifr-text-muted)]"
                    )}
                  >
                    {stats.completed}/{stats.total}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ifr-text-muted)]">
                  {section.sectionDescription}
                </p>
              </div>
              <div className="mt-3">
                <ProgressBar
                  value={pct}
                  className="h-1 w-full bg-[var(--ifr-border)]/50"
                  aria-label={`${section.sectionTitle} completion`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
