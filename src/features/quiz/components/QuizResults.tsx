"use client";

import { useState, useMemo } from "react";
import { ArrowLeft, Check, CheckCircle2, Clock, Flame, Trophy, X } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ProgressRing } from "./ui/ProgressRing";
import { Confetti } from "./ui/Confetti";
import { getScoreFeedback, formatDuration } from "@/features/quiz/model/scoring";
import { allPracticeSections as sections } from "@/content/practice";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import type { QuizAnswer, QuizResult } from "@/features/quiz/model/types";
import type { QuizQuestion } from "@/features/drill";

interface QuizResultsProps {
  result: QuizResult;
  questions: QuizQuestion[];
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export function QuizResults({
  result,
  questions,
  onPlayAgain,
  onBackToMenu,
}: QuizResultsProps) {
  const [showMistakes, setShowMistakes] = useState(false);

  const percentage = Math.round((result.correctAnswers / result.totalQuestions) * 100);
  const feedback = getScoreFeedback(percentage);
  const shouldCelebrate = percentage >= 70;

  // Get questions that were answered incorrectly
  const mistakes = useMemo(() => {
    return result.answers
      .filter((answer) => !answer.isCorrect && !answer.skipped)
      .map((answer) => {
        const question = questions.find((q) => q.id === answer.questionId);
        return question ? { answer, question } : null;
      })
      .filter(Boolean) as Array<{ answer: QuizAnswer; question: QuizQuestion }>;
  }, [result.answers, questions]);

  // Section breakdown
  const sectionBreakdown = useMemo(() => {
    return Object.entries(result.bySection)
      .map(([sectionId, stats]) => ({
        sectionId,
        percentage: Math.round((stats.correct / stats.total) * 100),
        correct: stats.correct,
        total: stats.total,
      }))
      .sort((a, b) => a.percentage - b.percentage);
  }, [result.bySection]);

  if (showMistakes) {
    return (
      <div className="mx-auto max-w-2xl">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowMistakes(false)}
          className="mb-4 -ml-2 h-auto gap-1.5 px-2.5 py-1.5 text-sm font-medium text-[var(--ifr-text-muted)] hover:text-[var(--ifr-text)]"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Results</span>
        </Button>

        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--ifr-text)]">
            Review Mistakes
          </h2>
          <span className="font-mono text-xs font-semibold tabular-nums text-[var(--ifr-danger)]">
            {mistakes.length} missed
          </span>
        </div>

        <div className="space-y-4">
          {mistakes.map(({ answer, question }, index) => (
            <Card key={question.id} className="overflow-hidden">
              <div className="border-b border-[var(--ifr-border)]/70 bg-[var(--ifr-surface-muted)]/50 px-5 py-2.5">
                <span className="eyebrow font-mono">Question {index + 1}</span>
              </div>
              <div className="p-5">
                <p className="mb-4 text-base font-semibold leading-relaxed text-[var(--ifr-text)]">
                  {question.prompt}
                </p>

                <div className="space-y-2">
                  {question.options.map((option) => {
                    const isCorrect = option.id === question.correctOptionId;
                    const wasSelected = option.id === answer.selectedOptionId;

                    return (
                      <div
                        key={option.id}
                        className={cn(
                          "flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm",
                          isCorrect &&
                            "border-[var(--ifr-success)]/50 bg-[var(--ifr-success-soft)]",
                          wasSelected &&
                            !isCorrect &&
                            "border-[var(--ifr-danger)]/50 bg-[var(--ifr-danger-soft)]",
                          !isCorrect &&
                            !wasSelected &&
                            "border-transparent text-[var(--ifr-text-muted)]"
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold",
                            isCorrect && "bg-[var(--ifr-success)] text-white",
                            wasSelected && !isCorrect && "bg-[var(--ifr-danger)] text-white",
                            !isCorrect &&
                              !wasSelected &&
                              "bg-[var(--ifr-surface-muted)] text-[var(--ifr-text-muted)]"
                          )}
                        >
                          {isCorrect ? (
                            <Check size={12} strokeWidth={3} aria-hidden="true" />
                          ) : wasSelected ? (
                            <X size={12} strokeWidth={3} aria-hidden="true" />
                          ) : (
                            option.id
                          )}
                        </span>
                        <span
                          className={cn(
                            "flex-1 leading-relaxed",
                            isCorrect && "font-semibold text-[var(--ifr-success)]",
                            wasSelected && !isCorrect && "text-[var(--ifr-danger)] line-through"
                          )}
                        >
                          {option.text}
                        </span>
                        {isCorrect && (
                          <span className="shrink-0 rounded-full bg-[var(--ifr-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ifr-success)]">
                            Correct
                          </span>
                        )}
                        {wasSelected && !isCorrect && (
                          <span className="shrink-0 rounded-full bg-[var(--ifr-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ifr-danger)]">
                            Yours
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Confetti trigger={shouldCelebrate} intensity={percentage >= 90 ? "high" : "medium"} />

      {/* Main score card */}
      <Card className="p-6 text-center sm:p-8">
        <ProgressRing progress={percentage} size={144} strokeWidth={10}>
          <div className="text-center">
            <div className="font-mono text-3xl font-bold tabular-nums text-[var(--ifr-text)]">
              {percentage}%
            </div>
          </div>
        </ProgressRing>
        <h2 className="mt-4 text-xl font-bold tracking-tight text-[var(--ifr-text)]">
          {feedback.message}
        </h2>
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ifr-text-muted)]">
          <Clock size={13} aria-hidden="true" />
          <span className="font-mono tabular-nums">{formatDuration(result.timeSpent)}</span>
        </p>
      </Card>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-success-soft)] text-[var(--ifr-success)]">
            <CheckCircle2 size={14} aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-text)]">
            {result.correctAnswers}/{result.totalQuestions}
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Correct</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-accent-soft)] text-[var(--ifr-accent)]">
            <Trophy size={14} aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-text)]">
            {result.score.toLocaleString()}
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Points</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-warning-soft)] text-[var(--ifr-warning)]">
            <Flame size={14} aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-text)]">
            {result.maxStreak}
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Max Streak</div>
        </Card>
      </div>

      {/* Section breakdown */}
      {sectionBreakdown.length > 1 && (
        <Card className="p-5">
          <h3 className="eyebrow mb-4">Performance by Topic</h3>
          <div className="space-y-3.5">
            {sectionBreakdown.map((section) => (
              <div key={section.sectionId}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-[var(--ifr-text)]">
                    {sections.find((s) => s.sectionId === section.sectionId)?.sectionTitle ??
                      section.sectionId.replace(/-/g, " ")}
                  </span>
                  <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--ifr-text-muted)]">
                    {section.correct}/{section.total} · {section.percentage}%
                  </span>
                </div>
                <ProgressBar
                  value={section.percentage}
                  className="h-2 bg-[var(--ifr-surface-muted)]"
                  indicatorClassName={cn(
                    section.percentage >= 80 && "bg-[var(--ifr-success)]",
                    section.percentage >= 60 && section.percentage < 80 && "bg-[var(--ifr-warning)]",
                    section.percentage < 60 && "bg-[var(--ifr-danger)]"
                  )}
                  aria-label={`${section.sectionId} quiz result`}
                />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Action buttons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {mistakes.length > 0 && (
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setShowMistakes(true)}
            className="rounded-xl py-6 text-sm font-semibold"
          >
            Review Mistakes ({mistakes.length})
          </Button>
        )}
        <Button
          size="lg"
          onClick={onPlayAgain}
          className={cn(
            "rounded-xl py-6 text-sm font-semibold",
            mistakes.length === 0 && "sm:col-span-2"
          )}
        >
          Quiz Me Again
        </Button>
      </div>

      <Button
        variant="ghost"
        onClick={onBackToMenu}
        className="w-full text-sm font-medium text-[var(--ifr-text-muted)] hover:text-[var(--ifr-text)]"
      >
        Back to Dashboard
      </Button>
    </div>
  );
}
