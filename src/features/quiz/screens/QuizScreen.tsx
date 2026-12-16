"use client";

import { Suspense, useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/shared/ui/button";
import { QuizDashboard } from "@/features/quiz/components/QuizDashboard";
import { QuizSession } from "@/features/quiz/components/QuizSession";
import { QuizResults } from "@/features/quiz/components/QuizResults";
import { ProgramSelector, normalizeProgramId, useProgram, type ProgramId } from "@/features/programs";
import { ToastContainer } from "@/shared/ui/Toast";
import { useQuizSession } from "@/features/quiz/hooks/useQuizSession";
import { useToast } from "@/shared/ui/toast/useToast";
import { buildDrillQuestions, filterDrillQuestions } from "@/features/drill";
import { allPracticeSections as sections } from "@/content/practice";
import type { QuizOptionId } from "@/features/drill";
import { getQuizEligibleQuestions } from "@/features/quiz/model/buildQuizQuestions";

// Streak milestones to celebrate
const STREAK_MILESTONES = new Set([3, 5, 10, 15, 20]);

function QuizPageContent() {
  const searchParams = useSearchParams();
  const { programId, setProgramId } = useProgram();
  const { toasts, show: showToast, dismiss } = useToast();

  const requestedProgram = normalizeProgramId(searchParams.get("program"));
  const appliedParamRef = useRef<ProgramId | null>(null);
  useEffect(() => {
    if (requestedProgram && appliedParamRef.current !== requestedProgram) {
      appliedParamRef.current = requestedProgram;
      setProgramId(requestedProgram);
    }
  }, [requestedProgram, setProgramId]);

  // Track last streak milestone fired so we don't repeat it
  const lastMilestoneRef = useRef<number>(0);

  // Pure question pool filtering (no IndexedDB drill hook needed)
  const allQuestions = useMemo(() => buildDrillQuestions(sections), []);
  const filteredQuestions = useMemo(
    () => filterDrillQuestions(allQuestions, { programId }),
    [allQuestions, programId],
  );
  const quizEligibleQuestions = useMemo(
    () => getQuizEligibleQuestions(filteredQuestions),
    [filteredQuestions],
  );

  // Quiz session state
  const session = useQuizSession({
    sections,
    programId,
  });

  // Pause modal state
  const [showPauseModal, setShowPauseModal] = useState(false);

  // Handle pause
  const handlePause = () => {
    session.pause();
    setShowPauseModal(true);
  };

  // Handle resume
  const handleResume = () => {
    setShowPauseModal(false);
    session.resume();
  };

  // Handle end session from pause menu
  const handleEndFromPause = () => {
    setShowPauseModal(false);
    session.endSession();
  };

  // Wrapped selectOption with streak milestone toasts
  const handleSelectOption = useCallback(
    (optionId: QuizOptionId) => {
      session.selectOption(optionId);

      // Peek at what the new streak will be
      const correct = optionId === session.currentQuestion?.correctOptionId;
      const newStreak = correct ? session.streak + 1 : 0;

      if (
        correct &&
        STREAK_MILESTONES.has(newStreak) &&
        newStreak !== lastMilestoneRef.current
      ) {
        lastMilestoneRef.current = newStreak;
        const msgs: Record<number, { msg: string; icon: string }> = {
          3:  { msg: "3 in a row! 🔥", icon: "🔥" },
          5:  { msg: "5 streak — on a roll!", icon: "⚡" },
          10: { msg: "10 correct! Crushing it!", icon: "🏆" },
          15: { msg: "15 straight — you're flying!", icon: "✈️" },
          20: { msg: "20-question streak! Incredible!", icon: "🎯" },
        };
        const m = msgs[newStreak];
        if (m) {
          showToast({
            message: m.msg,
            icon: m.icon,
            variant: "milestone",
            durationMs: 2800,
          });
        }
      }
    },
    [session, showToast]
  );

  // Show completion toast when results phase starts
  const prevPhaseRef = useRef(session.phase);
  useEffect(() => {
    if (session.phase !== prevPhaseRef.current) {
      if (session.phase === "results" && session.result) {
        const pct = Math.round(
          (session.result.correctAnswers / session.result.totalQuestions) * 100
        );
        if (pct >= 90) {
          showToast({
            message: `Excellent — ${pct}% on this quiz. ✈️`,
            variant: "success",
            durationMs: 4000,
          });
        } else if (pct >= 70) {
          showToast({
            message: `Quiz complete — ${pct}%. Good work!`,
            variant: "success",
            durationMs: 3500,
          });
        } else {
          showToast({
            message: `Quiz complete — ${pct}%. Review your weak areas.`,
            detail: "Check the section breakdown below.",
            variant: "info",
            durationMs: 4000,
          });
        }
      }
      prevPhaseRef.current = session.phase;
    }
  }, [session.phase, session.result, showToast]);

  // Render based on phase
  return (
    <div className="mx-auto max-w-[1100px] px-6 py-6">
      {/* Toast layer */}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />

      {/* Program selector - only show on dashboard */}
      {session.phase === "dashboard" && (
        <ProgramSelector value={programId} onChange={setProgramId} />
      )}

      {/* Dashboard phase */}
      {session.phase === "dashboard" && (
        <QuizDashboard
          config={session.config}
          onChangeConfig={session.setConfig}
          onStart={session.startSession}
          availableQuestions={quizEligibleQuestions.length}
          studyQuestions={filteredQuestions.length}
          programId={programId}
        />
      )}

      {/* Session phase */}
      {session.phase === "session" && session.currentQuestion && (
        <>
          <QuizSession
            mode={session.config.mode}
            currentQuestion={session.currentQuestion}
            currentIndex={session.currentIndex}
            totalQuestions={session.totalQuestions}
            selectedOptionId={session.selectedOptionId}
            score={session.score}
            streak={session.streak}
            lives={session.lives}
            timeRemaining={session.timeRemaining}
            isPaused={session.isPaused}
            flaggedQuestions={session.flaggedQuestions}
            onSelectOption={handleSelectOption}
            onNext={session.nextQuestion}
            onSkip={session.skipQuestion}
            onFlag={session.flagQuestion}
            onPause={handlePause}
            onTimeout={session.onTimeout}
          />

          {/* Pause Modal */}
          {showPauseModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="w-full max-w-sm rounded-xl border border-[var(--ifr-border)] bg-[var(--ifr-surface)] p-6 shadow-xl">
                <h2 className="mb-4 text-lg font-semibold text-[var(--ifr-text)]">
                  Paused
                </h2>
                <p className="mb-6 text-sm text-[var(--ifr-text-muted)]">
                  Question {session.currentIndex + 1} of {session.totalQuestions}
                </p>
                <div className="space-y-3">
                  <Button onClick={handleResume} size="lg" className="w-full">
                    Resume
                  </Button>
                  <Button
                    onClick={handleEndFromPause}
                    variant="secondary"
                    size="lg"
                    className="w-full"
                  >
                    End Quiz
                  </Button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Results phase */}
      {session.phase === "results" && session.result && (
        <QuizResults
          result={session.result}
          questions={session.questions}
          onPlayAgain={session.startSession}
          onBackToMenu={session.resetToDashboard}
        />
      )}
    </div>
  );
}

export function QuizScreen() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1100px] px-6 py-6">
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--ifr-accent)] border-t-transparent" />
          </div>
        </div>
      }
    >
      <QuizPageContent />
    </Suspense>
  );
}
