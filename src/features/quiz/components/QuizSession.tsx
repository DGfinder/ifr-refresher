"use client";

import { useEffect } from "react";
import { Check, CheckCircle2, ExternalLink, Flag, X, XCircle } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { Timer } from "./ui/Timer";
import { StreakCounter } from "./ui/StreakCounter";
import { ScoreDisplay } from "./ui/ScoreDisplay";
import { LivesDisplay } from "./ui/LivesDisplay";
import { useKeyboardNav } from "@/features/quiz/hooks/useKeyboardNav";
import { useQuizTimer } from "@/features/quiz/hooks/useQuizTimer";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { airlineStudySections } from "@/content/registry/sections";
import type { QuizQuestion, QuizOptionId } from "@/features/drill";
import type { QuizGameMode } from "@/features/quiz/model/types";

const AIRLINE_SECTION_IDS = new Set(airlineStudySections.map((s) => s.sectionId));

function getReviewHref(sectionId: string, moduleId: string): string {
  if (AIRLINE_SECTION_IDS.has(sectionId)) {
    return `/airline?section=${encodeURIComponent(sectionId)}&module=${encodeURIComponent(moduleId)}`;
  }
  return `/study/${encodeURIComponent(moduleId)}`;
}

interface QuizSessionProps {
  mode: QuizGameMode;
  currentQuestion: QuizQuestion;
  currentIndex: number;
  totalQuestions: number;
  selectedOptionId: QuizOptionId | null;
  score: number;
  streak: number;
  lives: number;
  timeRemaining: number;
  isPaused: boolean;
  flaggedQuestions: Set<string>;
  onSelectOption: (optionId: QuizOptionId) => void;
  onNext: () => void;
  onSkip: () => void;
  onFlag: () => void;
  onPause: () => void;
  onTimeout: () => void;
}

export function QuizSession({
  mode,
  currentQuestion,
  currentIndex,
  totalQuestions,
  selectedOptionId,
  score,
  streak,
  lives,
  timeRemaining,
  isPaused,
  flaggedQuestions,
  onSelectOption,
  onNext,
  onSkip,
  onFlag,
  onPause,
  onTimeout,
}: QuizSessionProps) {
  const isAnswered = selectedOptionId !== null;
  const isCorrect = selectedOptionId === currentQuestion.correctOptionId;
  const isFlagged = flaggedQuestions.has(currentQuestion.id);
  const showTimer = mode === "timed";
  const showLives = mode === "challenge";
  const showScore = mode !== "learn";

  const flashState = isAnswered ? (isCorrect ? "correct" : "incorrect") : null;

  // Timer hook for timed mode
  const timer = useQuizTimer({
    initialTime: timeRemaining,
    onTimeout,
    autoStart: showTimer && !isPaused,
  });
  const { reset: resetTimer, start: startTimer, pause: pauseTimer, resume: resumeTimer } = timer;

  // Sync external time with timer
  useEffect(() => {
    if (showTimer) {
      resetTimer(timeRemaining);
      if (!isPaused) {
        startTimer();
      }
    }
  }, [currentIndex, isPaused, showTimer, timeRemaining, resetTimer, startTimer]);

  // Pause/resume timer
  useEffect(() => {
    if (isPaused) {
      pauseTimer();
    } else if (showTimer && !isAnswered) {
      resumeTimer();
    }
  }, [isPaused, isAnswered, showTimer, pauseTimer, resumeTimer]);

  // Stop timer when answered
  useEffect(() => {
    if (isAnswered) {
      pauseTimer();
    }
  }, [isAnswered, pauseTimer]);

  // Keyboard navigation
  useKeyboardNav({
    onSelectOption,
    onNext,
    onPause,
    onSkip: mode === "learn" ? onSkip : undefined,
    isAnswered,
    isEnabled: !isPaused,
  });

  const progressPercent = ((currentIndex + 1) / totalQuestions) * 100;
  const reviewHref = getReviewHref(currentQuestion.sectionId, currentQuestion.moduleId);

  return (
    <div className="mx-auto max-w-2xl">
      {/* Top bar */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPause}
          aria-label="Pause"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] text-[var(--ifr-text-muted)] shadow-[var(--ifr-shadow-card)] transition-colors hover:border-[var(--ifr-accent)]/50 hover:text-[var(--ifr-text)]"
        >
          <X size={17} aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3">
          {showLives && <LivesDisplay lives={lives} />}
          {showScore && <ScoreDisplay score={score} streak={streak} />}
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-2 flex items-center justify-between text-xs font-medium text-[var(--ifr-text-muted)]">
        <span className="font-mono tabular-nums">
          Question {currentIndex + 1} / {totalQuestions}
        </span>
        <div className="flex items-center gap-3">
          <StreakCounter streak={streak} />
          {showTimer && (
            <Timer
              timeRemaining={timer.timeRemaining}
              isRunning={timer.isRunning}
              onTimeout={onTimeout}
            />
          )}
        </div>
      </div>
      <ProgressBar
        value={progressPercent}
        className="mb-6 h-2 bg-[var(--ifr-surface-muted)]"
        aria-label="Quiz progress"
      />

      {/* Question card — semantic accent border on answer */}
      <div
        className={cn(
          "overflow-hidden rounded-2xl border-2 bg-[var(--ifr-surface)] shadow-[var(--ifr-shadow-elevated)] transition-colors duration-200",
          flashState === "correct" && "border-[var(--ifr-success)]",
          flashState === "incorrect" && "border-[var(--ifr-danger)]",
          !flashState && "border-[var(--ifr-border)]"
        )}
      >
        {/* Card header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--ifr-border)]/70 bg-[var(--ifr-surface-muted)]/45 px-6 py-3">
          <span className="eyebrow">
            {currentQuestion.options.length === 2 ? "True or False" : "Multiple Choice"}
          </span>
          <button
            type="button"
            onClick={onFlag}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
              isFlagged
                ? "bg-[var(--ifr-warning-soft)] text-[var(--ifr-warning)]"
                : "text-[var(--ifr-text-muted)] hover:bg-[var(--ifr-surface)] hover:text-[var(--ifr-warning)]"
            )}
          >
            <Flag
              size={13}
              aria-hidden="true"
              className={isFlagged ? "fill-current" : undefined}
            />
            <span>{isFlagged ? "Flagged" : "Flag"}</span>
          </button>
        </div>

        {/* Question prompt */}
        <div className="px-6 py-6">
          <p className="text-lg font-semibold leading-relaxed text-[var(--ifr-text)] md:text-[19px]">
            {currentQuestion.prompt}
          </p>
        </div>

        {/* Options */}
        <div className="space-y-2.5 border-t border-[var(--ifr-border)]/70 bg-[var(--ifr-bg)]/40 p-4 sm:p-5">
          {currentQuestion.options.map((option) => {
            const isSelected = option.id === selectedOptionId;
            const isCorrectOption = option.id === currentQuestion.correctOptionId;
            const showCorrect = isAnswered && isCorrectOption;
            const showIncorrect = isAnswered && isSelected && !isCorrectOption;
            const isMutedOption = isAnswered && !showCorrect && !showIncorrect;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => !isAnswered && onSelectOption(option.id)}
                disabled={isAnswered}
                className={cn(
                  "flex w-full items-start gap-3.5 rounded-xl border-2 bg-[var(--ifr-surface)] px-4 py-3.5 text-left",
                  "transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifr-focus-ring)]",
                  !isAnswered && [
                    "border-[var(--ifr-border)] shadow-[var(--ifr-shadow-card)]",
                    "hover:-translate-y-0.5 hover:border-[var(--ifr-accent)]/60 hover:bg-[var(--ifr-accent-soft)]/50 hover:shadow-[var(--ifr-shadow-card-hover)]",
                    "active:translate-y-0 active:scale-[0.99]",
                  ],
                  isAnswered && "cursor-default",
                  showCorrect &&
                    "border-[var(--ifr-success)] bg-[var(--ifr-success-soft)] shadow-[var(--ifr-shadow-card)]",
                  showIncorrect &&
                    "border-[var(--ifr-danger)] bg-[var(--ifr-danger-soft)]",
                  isMutedOption && "border-[var(--ifr-border)]/60 opacity-60",
                  !showCorrect &&
                    !showIncorrect &&
                    isSelected &&
                    "border-[var(--ifr-accent)] bg-[var(--ifr-accent-soft)]"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-colors",
                    showCorrect &&
                      "border-[var(--ifr-success)] bg-[var(--ifr-success)] text-white",
                    showIncorrect &&
                      "border-[var(--ifr-danger)] bg-[var(--ifr-danger)] text-white",
                    !showCorrect &&
                      !showIncorrect &&
                      "border-[var(--ifr-border)] bg-[var(--ifr-surface-muted)] text-[var(--ifr-text-muted)]"
                  )}
                >
                  {showCorrect ? (
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                  ) : showIncorrect ? (
                    <X size={14} strokeWidth={3} aria-hidden="true" />
                  ) : (
                    option.id
                  )}
                </span>
                <span
                  className={cn(
                    "flex-1 pt-0.5 text-sm leading-relaxed md:text-[15px]",
                    showCorrect && "font-semibold text-[var(--ifr-success)]",
                    showIncorrect && "font-medium text-[var(--ifr-danger)]",
                    !showCorrect && !showIncorrect && "text-[var(--ifr-text)]"
                  )}
                >
                  {option.text}
                </span>
              </button>
            );
          })}
        </div>

        {/* Feedback and actions */}
        {isAnswered && (
          <div className="space-y-3 border-t border-[var(--ifr-border)] bg-[var(--ifr-surface)] p-5">
            <div
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold",
                isCorrect
                  ? "border-[var(--ifr-success)]/35 bg-[var(--ifr-success-soft)] text-[var(--ifr-success)]"
                  : "border-[var(--ifr-danger)]/35 bg-[var(--ifr-danger-soft)] text-[var(--ifr-danger)]"
              )}
            >
              {isCorrect ? (
                <CheckCircle2 size={17} aria-hidden="true" />
              ) : (
                <XCircle size={17} aria-hidden="true" />
              )}
              <span>
                {isCorrect
                  ? streak >= 3
                    ? `Nailed it — ${streak} in a row`
                    : "Correct — well done."
                  : "Not quite — review the highlighted answer above."}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <a
                href={reviewHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ifr-accent)] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifr-focus-ring)]"
              >
                <span>Review lesson and sources</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>
            <p className="sr-only" role="status" aria-label="Answer review announcement">
              Answer recorded. Review lesson and sources opens in a new tab.
            </p>
            <Button onClick={onNext} size="lg" className="w-full rounded-xl py-6 text-base font-semibold">
              {currentIndex + 1 >= totalQuestions ? "See Results" : "Next Question"}
            </Button>
          </div>
        )}

        {/* Pre-answer actions */}
        {!isAnswered && mode === "learn" && (
          <div className="flex items-center justify-between border-t border-[var(--ifr-border)]/70 px-5 py-3">
            <Button
              variant="link"
              size="sm"
              onClick={onSkip}
              className="h-auto px-0 py-0 text-sm font-medium text-[var(--ifr-text-muted)] no-underline hover:text-[var(--ifr-text)] hover:underline"
            >
              Skip question
            </Button>
          </div>
        )}
      </div>

      {/* Keyboard hints */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[var(--ifr-text-muted)]">
        <span>
          Press{" "}
          <kbd className="rounded border border-[var(--ifr-border)] bg-[var(--ifr-surface)] px-1.5 py-0.5 font-mono text-[11px]">
            1–{currentQuestion.options.length}
          </kbd>{" "}
          to answer
        </span>
        {isAnswered && (
          <span>
            ·{" "}
            <kbd className="rounded border border-[var(--ifr-border)] bg-[var(--ifr-surface)] px-1.5 py-0.5 font-mono text-[11px]">
              Enter
            </kbd>{" "}
            for next
          </span>
        )}
      </div>
    </div>
  );
}
