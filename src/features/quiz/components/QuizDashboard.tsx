"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Flame, History } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { ModeSelector } from "./ModeSelector";
import { SessionConfig } from "./SessionConfig";
import { getQuizStats, getRecentHistory } from "@/features/quiz/storage/quizHistoryStore";
import { QuizStatsSkeleton } from "@/shared/ui/Skeleton";
import { QuizHistoryEmptyState } from "@/shared/ui/EmptyState";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import type { QuizGameMode, QuizSessionConfig } from "@/features/quiz/model/types";
import type { ProgramId } from "@/features/programs";

interface QuizDashboardProps {
  config: QuizSessionConfig;
  onChangeConfig: (updates: Partial<QuizSessionConfig>) => void;
  onStart: () => void;
  availableQuestions: number;
  studyQuestions: number;
  programId: ProgramId;
}

type StatsType = Awaited<ReturnType<typeof getQuizStats>>;
type HistoryType = Awaited<ReturnType<typeof getRecentHistory>>;

const DEFAULT_STATS: StatsType = {
  lastScore: null,
  bestScore: 0,
  dailyStreak: 0,
  totalQuizzes: 0,
  totalCorrect: 0,
  totalQuestions: 0,
  averageScore: 0,
};

export function QuizDashboard({
  config,
  onChangeConfig,
  onStart,
  availableQuestions,
  studyQuestions,
  programId,
}: QuizDashboardProps) {
  const [stats, setStats] = useState<StatsType>(DEFAULT_STATS);
  const [recentHistory, setRecentHistory] = useState<HistoryType>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getQuizStats(), getRecentHistory(3)]).then(([s, h]) => {
      setStats(s);
      setRecentHistory(h);
      setLoading(false);
    });
  }, []);

  const handleModeChange = (mode: QuizGameMode) => {
    onChangeConfig({ mode });
  };

  const handleQuestionCountChange = (count: number | "all") => {
    onChangeConfig({ questionCount: count });
  };

  const handleTimeChange = (seconds: number) => {
    onChangeConfig({ timePerQuestion: seconds });
  };

  const canStart = availableQuestions > 0;
  const hasHistory = !loading && stats.totalQuizzes > 0;
  const isFirstTime = !loading && stats.totalQuizzes === 0;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* First-run banner */}
      {isFirstTime && (
        <Card className="border-[var(--ifr-accent)]/35 bg-[var(--ifr-accent-soft)]/70 px-5 py-4">
          <p className="text-sm font-semibold text-[var(--ifr-text)]">
            Ready to test your IFR knowledge?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--ifr-text-muted)]">
            Every quiz question uses authored answer options — no recycled filler. Your results save offline.
          </p>
        </Card>
      )}

      {/* Stats row — skeleton while loading */}
      {loading ? (
        <QuizStatsSkeleton />
      ) : (
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-4 text-center">
            <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-accent-soft)] text-[var(--ifr-accent)]">
              <CheckCircle2 size={14} aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-text)]">
              {stats.lastScore !== null ? `${stats.lastScore}%` : "—"}
            </div>
            <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Last Score</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-success-soft)] text-[var(--ifr-success)]">
              <Award size={14} aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ifr-text)]">
              {stats.bestScore > 0 ? `${stats.bestScore}%` : "—"}
            </div>
            <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Best Score</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ifr-warning-soft)] text-[var(--ifr-warning)]">
              <Flame size={14} aria-hidden="true" />
            </div>
            <div
              className={cn(
                "font-mono text-2xl font-bold tabular-nums",
                stats.dailyStreak >= 7 && "text-[var(--ifr-warning)]",
                stats.dailyStreak >= 3 && stats.dailyStreak < 7 && "text-[var(--ifr-success)]",
                stats.dailyStreak < 3 && "text-[var(--ifr-text)]"
              )}
            >
              {stats.dailyStreak > 0 ? `${stats.dailyStreak}d` : "—"}
            </div>
            <div className="mt-0.5 text-xs font-medium text-[var(--ifr-text-muted)]">Daily Streak</div>
          </Card>
        </div>
      )}

      {/* Mode selector */}
      <Card className="p-5 sm:p-6">
        <ModeSelector
          selectedMode={config.mode}
          onSelectMode={handleModeChange}
        />
      </Card>

      {/* Session config */}
      <Card className="p-5 sm:p-6">
        <SessionConfig
          mode={config.mode}
          questionCount={config.questionCount}
          timePerQuestion={config.timePerQuestion ?? 30}
          onChangeQuestionCount={handleQuestionCountChange}
          onChangeTimePerQuestion={handleTimeChange}
          availableQuestions={availableQuestions}
        />
      </Card>

      {availableQuestions === 0 && (
        <Card className="border-[var(--ifr-warning)]/35 bg-[var(--ifr-warning-soft)] p-5">
          <p className="text-sm font-semibold text-[var(--ifr-text)]">
            No scored questions with authored answer options are available for this program.
          </p>
          <p className="mt-1 text-sm text-[var(--ifr-text-muted)]">
            Quizzes use only questions with authored options.
            {studyQuestions > 0 &&
              ` ${studyQuestions} study card${studyQuestions === 1 ? " is" : "s are"} available in Flashcards.`}
          </p>
          <Button asChild variant="outline" className="mt-4">
            <Link href={`/flashcard?program=${programId}`}>Study Flashcards</Link>
          </Button>
        </Card>
      )}

      {availableQuestions > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-[var(--ifr-border)]/70 bg-[var(--ifr-surface)] px-4 py-3 text-xs text-[var(--ifr-text-muted)]">
          <span>
            <strong className="font-mono font-semibold text-[var(--ifr-text)]">
              {availableQuestions}
            </strong>{" "}
            authored scored question{availableQuestions === 1 ? "" : "s"} in this pathway
          </span>
          {availableQuestions < 10 && <span>Choose All for full bank</span>}
        </div>
      )}

      {/* Start button */}
      <Button
        onClick={onStart}
        disabled={!canStart}
        size="lg"
        className="w-full rounded-xl py-6 text-base font-semibold shadow-[var(--ifr-shadow-card)] active:scale-[0.985]"
      >
        {canStart
          ? `Quiz Me — ${availableQuestions} question${availableQuestions !== 1 ? "s" : ""}`
          : "No Questions Available"}
      </Button>

      {/* Recent history or empty state */}
      {loading ? null : hasHistory ? (
        <Card className="p-4">
          <h4 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ifr-text-muted)]">
            <History size={13} aria-hidden="true" />
            <span>Recent Sessions</span>
          </h4>
          <div className="flex flex-wrap gap-2">
            {recentHistory.map((session, index) => (
              <div
                key={index}
                className="flex items-center gap-2 rounded-xl border border-[var(--ifr-border)] bg-[var(--ifr-surface-muted)]/70 px-3 py-1.5 text-xs"
              >
                <span className="font-medium capitalize text-[var(--ifr-text-muted)]">
                  {session.mode}
                </span>
                <span className="font-mono font-semibold tabular-nums text-[var(--ifr-text)]">
                  {session.correct}/{session.total}
                </span>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <QuizHistoryEmptyState />
      )}
    </div>
  );
}
