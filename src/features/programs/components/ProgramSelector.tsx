"use client";

import type { ProgramId } from "@/features/programs/model/types";
import { STUDY_PROGRAMS } from "@/features/programs/registry/programs";
import { cn } from "@/shared/lib/cn";

interface ProgramSelectorProps {
  value: ProgramId;
  onChange: (programId: ProgramId) => void;
}

export function ProgramSelector({ value, onChange }: ProgramSelectorProps) {
  const currentProgram = STUDY_PROGRAMS.find((p) => p.id === value);

  return (
    <div className="mb-6 space-y-2.5">
      {/* Horizontal scrollable pathway pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STUDY_PROGRAMS.map((program) => {
          const isSelected = program.id === value;
          const isAirline = program.id === "airline";
          return (
            <button
              key={program.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(program.id)}
              className={cn(
                "min-h-[38px] flex-shrink-0 whitespace-nowrap rounded-xl border px-4 py-1.5 text-sm font-semibold transition-all duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifr-focus-ring)]",
                isSelected
                  ? "border-[var(--ifr-cta-bg)] bg-[var(--ifr-cta-bg)] text-[var(--ifr-cta-fg)] shadow-[var(--ifr-shadow-card)]"
                  : isAirline
                    ? "border-[var(--ifr-accent)]/40 bg-[var(--ifr-accent-soft)] text-[var(--ifr-accent)] hover:border-[var(--ifr-accent)]"
                    : "border-[var(--ifr-border)] bg-[var(--ifr-surface)] text-[var(--ifr-text-muted)] hover:border-[var(--ifr-accent)]/50 hover:text-[var(--ifr-text)]"
              )}
            >
              {program.name}
            </button>
          );
        })}
      </div>

      {/* Program description strip */}
      {currentProgram && (
        <p className="rounded-xl border border-[var(--ifr-border)]/70 bg-[var(--ifr-surface)] px-4 py-2.5 text-sm text-[var(--ifr-text-muted)] shadow-[var(--ifr-shadow-card)]">
          {currentProgram.description}
        </p>
      )}
    </div>
  );
}
