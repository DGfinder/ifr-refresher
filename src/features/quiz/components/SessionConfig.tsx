"use client";

import { cn } from "@/shared/lib/cn";
import type { QuizGameMode } from "@/features/quiz/model/types";

interface SessionConfigProps {
  mode: QuizGameMode;
  questionCount: number | "all";
  timePerQuestion: number;
  onChangeQuestionCount: (count: number | "all") => void;
  onChangeTimePerQuestion: (seconds: number) => void;
  availableQuestions: number;
}

const QUESTION_OPTIONS = [10, 20, 50, "all"] as const;
const TIME_OPTIONS = [15, 30, 45, 60] as const;

export function SessionConfig({
  mode,
  questionCount,
  timePerQuestion,
  onChangeQuestionCount,
  onChangeTimePerQuestion,
  availableQuestions,
}: SessionConfigProps) {
  const showTimeConfig = mode === "timed";

  return (
    <div className="space-y-4">
      {/* Question Count */}
      <div className="space-y-2.5">
        <p className="eyebrow">Question Count</p>
        <div className="flex flex-wrap gap-2">
          {QUESTION_OPTIONS.map((option) => {
            const isDisabled = typeof option === "number" && option > availableQuestions;
            const isSelected = questionCount === option;
            const disabledReason = isDisabled
              ? `Only ${availableQuestions} question${availableQuestions === 1 ? "" : "s"} with authored answer options are available.`
              : undefined;

            return (
              <button
                key={String(option)}
                type="button"
                aria-pressed={isSelected}
                onClick={() => !isDisabled && onChangeQuestionCount(option)}
                disabled={isDisabled}
                title={disabledReason}
                aria-label={
                  disabledReason
                    ? `${option} questions unavailable. ${disabledReason}`
                    : `${option} questions`
                }
                className={cn(
                  "min-h-[38px] rounded-xl border px-4 py-1.5 font-mono text-sm font-semibold tabular-nums transition-all duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifr-focus-ring)]",
                  isSelected
                    ? "border-[var(--ifr-cta-bg)] bg-[var(--ifr-cta-bg)] text-[var(--ifr-cta-fg)] shadow-[var(--ifr-shadow-card)]"
                    : "border-[var(--ifr-border)] bg-[var(--ifr-surface)] text-[var(--ifr-text)]",
                  !isSelected && !isDisabled && "hover:border-[var(--ifr-accent)]/60 hover:bg-[var(--ifr-accent-soft)]/50",
                  isDisabled && "cursor-not-allowed opacity-45"
                )}
              >
                {option === "all" ? `All (${availableQuestions})` : option}
                {isDisabled && <span className="sr-only"> — {disabledReason}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Time per Question (only for timed mode) */}
      {showTimeConfig && (
        <div className="space-y-2.5">
          <p className="eyebrow">Time per Question</p>
          <div className="flex flex-wrap gap-2">
            {TIME_OPTIONS.map((seconds) => {
              const isSelected = timePerQuestion === seconds;

              return (
                <button
                  key={seconds}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onChangeTimePerQuestion(seconds)}
                  className={cn(
                    "min-h-[38px] rounded-xl border px-4 py-1.5 font-mono text-sm font-semibold tabular-nums transition-all duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifr-focus-ring)]",
                    isSelected
                      ? "border-[var(--ifr-cta-bg)] bg-[var(--ifr-cta-bg)] text-[var(--ifr-cta-fg)] shadow-[var(--ifr-shadow-card)]"
                      : "border-[var(--ifr-border)] bg-[var(--ifr-surface)] text-[var(--ifr-text)] hover:border-[var(--ifr-accent)]/60 hover:bg-[var(--ifr-accent-soft)]/50"
                  )}
                >
                  {seconds}s
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode info summary */}
      <div className="rounded-xl border border-[var(--ifr-border)]/70 bg-[var(--ifr-surface-muted)]/60 px-4 py-3 text-xs leading-relaxed text-[var(--ifr-text-muted)]">
        {mode === "classic" && (
          <p>Answer at your own pace. Build consecutive streaks for bonus multipliers.</p>
        )}
        {mode === "timed" && (
          <p>
            <strong className="font-mono font-semibold text-[var(--ifr-text)]">{timePerQuestion}s</strong>{" "}
            per question. Faster accurate answers earn time-bonus points.
          </p>
        )}
        {mode === "learn" && (
          <p>No scoring pressure. Skip questions freely and open source lessons as you go.</p>
        )}
        {mode === "challenge" && (
          <p>3 lives. Every wrong answer costs a life, with a 2× score multiplier.</p>
        )}
      </div>
    </div>
  );
}
