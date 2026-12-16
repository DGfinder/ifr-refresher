"use client";

import { BookOpen, Check, CheckCircle2, Flame, Timer } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import type { QuizGameMode } from "@/features/quiz/model/types";

interface ModeSelectorProps {
  selectedMode: QuizGameMode;
  onSelectMode: (mode: QuizGameMode) => void;
}

interface ModeOption {
  id: QuizGameMode;
  name: string;
  description: string;
  icon: typeof CheckCircle2;
  pill: string;
}

const MODE_OPTIONS: ModeOption[] = [
  {
    id: "classic",
    name: "Classic",
    description: "Standard untimed quiz",
    icon: CheckCircle2,
    pill: "No timer",
  },
  {
    id: "timed",
    name: "Timed",
    description: "Race against the clock",
    icon: Timer,
    pill: "30s / Q",
  },
  {
    id: "learn",
    name: "Learn",
    description: "Study at your own pace",
    icon: BookOpen,
    pill: "No pressure",
  },
  {
    id: "challenge",
    name: "Challenge",
    description: "Three lives, high stakes",
    icon: Flame,
    pill: "3 lives · 2×",
  },
];

export function ModeSelector({ selectedMode, onSelectMode }: ModeSelectorProps) {
  return (
    <div className="space-y-3">
      <p className="eyebrow">Choose Mode</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {MODE_OPTIONS.map((mode) => {
          const isSelected = selectedMode === mode.id;
          const Icon = mode.icon;
          return (
            <button
              key={mode.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectMode(mode.id)}
              className={cn(
                "relative flex flex-col items-center gap-2 rounded-2xl border p-4 text-center transition-all duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifr-focus-ring)]",
                isSelected
                  ? "border-[var(--ifr-accent)] bg-[var(--ifr-accent-soft)] shadow-[var(--ifr-shadow-card-hover)]"
                  : "border-[var(--ifr-border)] bg-[var(--ifr-surface)] shadow-[var(--ifr-shadow-card)] hover:-translate-y-0.5 hover:border-[var(--ifr-accent)]/50"
              )}
            >
              {isSelected && (
                <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ifr-accent)] text-white">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
              )}

              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
                  isSelected
                    ? "bg-[var(--ifr-surface)] text-[var(--ifr-accent)] shadow-[var(--ifr-shadow-card)]"
                    : "bg-[var(--ifr-surface-muted)] text-[var(--ifr-text-muted)]"
                )}
              >
                <Icon size={20} aria-hidden="true" />
              </div>

              <span
                className={cn(
                  "text-sm font-semibold",
                  isSelected ? "text-[var(--ifr-accent)]" : "text-[var(--ifr-text)]"
                )}
              >
                {mode.name}
              </span>

              <span className="hidden text-xs leading-snug text-[var(--ifr-text-muted)] sm:block">
                {mode.description}
              </span>

              <span
                className={cn(
                  "mt-auto rounded-full px-2 py-0.5 font-mono text-[11px] font-medium",
                  isSelected
                    ? "bg-[var(--ifr-surface)] text-[var(--ifr-accent)]"
                    : "bg-[var(--ifr-surface-muted)] text-[var(--ifr-text-muted)]"
                )}
              >
                {mode.pill}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
