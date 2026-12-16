"use client";

import { useMemo } from "react";
import { AlertTriangle, Check, Layers, Sparkles } from "lucide-react";
import type { DrillQuestion, DrillState } from "@/features/drill";
import type { ProgramId } from "@/features/programs";
import { ProgramSelector } from "@/features/programs";
import { useDrill } from "@/features/drill";
import { allPracticeSections as sections } from "@/content/practice";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { cn } from "@/shared/lib/cn";
import { ProgressBar } from "@/shared/ui/ProgressBar";

export type StudyMode = "all" | "weak" | "new";

interface FlashcardDashboardProps {
  programId: ProgramId;
  onChangeProgramId: (id: ProgramId) => void;
  studyMode: StudyMode;
  onChangeStudyMode: (mode: StudyMode) => void;
  onStart: (queue: DrillQuestion[]) => void;
  /** Hidden when the route fixes the pathway, e.g. /radio. */
  showProgramSelector?: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = temp;
  }
  return copy;
}

export function buildSessionQueue(
  questions: DrillQuestion[],
  stats: DrillState,
  mode: StudyMode
): DrillQuestion[] {
  if (mode === "new") {
    return shuffle(questions.filter((q) => {
      const s = stats[q.id];
      return !s || s.seenCount === 0;
    }));
  }
  if (mode === "weak") {
    return shuffle(
      questions.filter((q) => {
        const s = stats[q.id];
        if (!s) return false;
        return s.unsureCount > s.gotItCount;
      })
    );
  }
  // "all": unseen first, then seen
  const unseen = questions.filter((q) => {
    const s = stats[q.id];
    return !s || s.seenCount === 0;
  });
  const seen = questions.filter((q) => {
    const s = stats[q.id];
    return s !== undefined && s.seenCount > 0;
  });
  return [...shuffle(unseen), ...shuffle(seen)];
}

const MODES: { id: StudyMode; label: string; description: string }[] = [
  { id: "all", label: "All Cards", description: "Unseen first, then revisit reviewed cards" },
  { id: "weak", label: "Weak Spots", description: "Only cards marked Unsure — drill until solid" },
  { id: "new", label: "Fresh Cards", description: "Cards you've never seen — zero distractions" },
];

export function FlashcardDashboard({
  programId,
  onChangeProgramId,
  studyMode,
  onChangeStudyMode,
  onStart,
  showProgramSelector = true,
}: FlashcardDashboardProps) {
  const { filteredQuestions, stats, getWeakCount, getSeenCount } = useDrill(sections, {
    programId,
  });

  const newCount = filteredQuestions.filter((q) => {
    const s = stats[q.id];
    return !s || s.seenCount === 0;
  }).length;
  const weakCount = getWeakCount();
  const totalCount = filteredQuestions.length;
  const seenCount = getSeenCount();

  const queueSize = useMemo(() => {
    if (studyMode === "new") return newCount;
    if (studyMode === "weak") return weakCount;
    return totalCount;
  }, [studyMode, newCount, weakCount, totalCount]);

  const handleStart = () => {
    const queue = buildSessionQueue(filteredQuestions, stats, studyMode);
    if (queue.length > 0) onStart(queue);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Program selector */}
      {showProgramSelector && <ProgramSelector value={programId} onChange={onChangeProgramId} />}

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-accent-soft)] text-[var(--ifr-accent)]">
            <Sparkles size={14} aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-text)]">
            {newCount}
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">New</div>
        </Card>
        <Card className="border-[var(--ifr-warning)]/35 bg-[var(--ifr-warning-soft)] p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-surface)]/80 text-[var(--ifr-warning)]">
            <AlertTriangle size={14} aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-warning)]">
            {weakCount}
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Weak</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-surface-muted)] text-[var(--ifr-text-muted)]">
            <Layers size={14} aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-text)]">
            {totalCount}
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Total</div>
        </Card>
      </div>

      {/* Progress bar */}
      {seenCount > 0 && totalCount > 0 && (
        <Card className="p-4">
          <div className="mb-2 flex justify-between text-xs font-medium text-[var(--ifr-text-muted)]">
            <span>Deck progress</span>
            <span className="font-mono tabular-nums text-[var(--ifr-text)]">
              {seenCount} / {totalCount} seen ({Math.round((seenCount / totalCount) * 100)}%)
            </span>
          </div>
          <ProgressBar
            value={(seenCount / totalCount) * 100}
            className="h-2 w-full"
            aria-label="Flashcard seen progress"
          />
        </Card>
      )}

      {/* Study mode selector */}
      <div>
        <p className="eyebrow mb-3">Study mode</p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {MODES.map((mode) => {
            const isSelected = studyMode === mode.id;
            const count = mode.id === "new" ? newCount : mode.id === "weak" ? weakCount : totalCount;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChangeStudyMode(mode.id)}
                className={cn(
                  "relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifr-focus-ring)]",
                  isSelected
                    ? "border-[var(--ifr-accent)] bg-[var(--ifr-accent-soft)] shadow-[var(--ifr-shadow-card-hover)]"
                    : "border-[var(--ifr-border)] bg-[var(--ifr-surface)] shadow-[var(--ifr-shadow-card)] hover:-translate-y-0.5 hover:border-[var(--ifr-accent)]/50"
                )}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      isSelected ? "text-[var(--ifr-accent)]" : "text-[var(--ifr-text)]"
                    )}
                  >
                    {mode.label}
                  </span>
                  {isSelected ? (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ifr-accent)] text-white">
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="font-mono text-xs tabular-nums text-[var(--ifr-text-muted)]">
                      {count}
                    </span>
                  )}
                </div>
                <p className="text-xs leading-snug text-[var(--ifr-text-muted)]">
                  {mode.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="pt-1">
        {queueSize === 0 ? (
          <Card className="bg-[var(--ifr-surface-muted)]/60 p-6 text-center shadow-none">
            <p className="text-sm font-semibold text-[var(--ifr-text)]">
              {studyMode === "weak"
                ? "No weak cards — you've nailed this set."
                : studyMode === "new"
                ? "No new cards left in this program."
                : "No cards available for this mode."}
            </p>
            <p className="mt-1 text-xs text-[var(--ifr-text-muted)]">
              {studyMode === "weak"
                ? 'Switch to "All Cards" to keep your edge sharp.'
                : studyMode === "new"
                ? 'Switch to "All Cards" to revisit everything.'
                : "Try a different study mode or program."}
            </p>
          </Card>
        ) : (
          <Button
            onClick={handleStart}
            size="lg"
            className="w-full rounded-xl py-6 text-base font-semibold shadow-[var(--ifr-shadow-card)] active:scale-[0.985]"
          >
            Study Now — {queueSize} card{queueSize !== 1 ? "s" : ""}
          </Button>
        )}
      </div>
    </div>
  );
}
