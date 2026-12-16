"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FlashcardDashboard, buildSessionQueue, type StudyMode } from "@/features/flashcards/components/FlashcardDashboard";
import { FlashcardSession, type SessionResults } from "@/features/flashcards/components/FlashcardSession";
import { FlashcardResults } from "@/features/flashcards/components/FlashcardResults";
import { ToastContainer } from "@/shared/ui/Toast";
import { useToast } from "@/shared/ui/toast/useToast";
import { useDrill } from "@/features/drill";
import { allPracticeSections as sections } from "@/content/practice";
import type { ProgramId } from "@/features/programs";
import { normalizeProgramId, useProgram } from "@/features/programs";
import type { DrillQuestion } from "@/features/drill";

type FlashcardPhase = "dashboard" | "session" | "results";

function FlashcardPageContent({
  programId,
  onChangeProgramId,
  pinned = false,
}: {
  programId: ProgramId;
  onChangeProgramId: (id: ProgramId) => void;
  pinned?: boolean;
}) {
  const [phase, setPhase] = useState<FlashcardPhase>("dashboard");
  const [studyMode, setStudyMode] = useState<StudyMode>("all");
  const [sessionQueue, setSessionQueue] = useState<DrillQuestion[]>([]);
  const [lastResults, setLastResults] = useState<SessionResults | null>(null);
  const { toasts, show: showToast, dismiss } = useToast();
  const prevPctRef = useRef<number | null>(null);

  const { filteredQuestions, stats, getWeakCount } = useDrill(sections, { programId });

  const handleStart = (queue: DrillQuestion[]) => {
    setSessionQueue(queue);
    setPhase("session");
  };

  const handleSessionEnd = (results: SessionResults) => {
    setLastResults(results);
    setPhase("results");

    // Toast on completion
    const pct = results.total > 0 ? Math.round((results.gotIt / results.total) * 100) : 0;
    if (pct >= 90) {
      showToast({
        message: `Nailed it — ${pct}% solid! ✈️`,
        variant: "success",
        durationMs: 4000,
      });
    } else if (pct >= 70) {
      showToast({
        message: `Session done — ${pct}% confirmed.`,
        variant: "success",
        durationMs: 3500,
      });
    } else if (results.total > 0) {
      showToast({
        message: "Session complete — focus on those weak cards.",
        variant: "info",
        durationMs: 3500,
      });
    }

    // Personal best toast
    if (prevPctRef.current !== null && pct > prevPctRef.current && pct >= 90) {
      showToast({
        message: "New personal best! 🏆",
        variant: "milestone",
        durationMs: 3000,
      });
    }
    prevPctRef.current = pct;
  };

  const handleStudyWeak = () => {
    const weakQueue = buildSessionQueue(filteredQuestions, stats, "weak");
    setSessionQueue(weakQueue);
    setStudyMode("weak");
    setPhase("session");
  };

  const handleBackToMenu = () => {
    setPhase("dashboard");
  };

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-6">
      {/* Toast layer */}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />

      {phase === "dashboard" && (
        <FlashcardDashboard
          programId={programId}
          onChangeProgramId={onChangeProgramId}
          studyMode={studyMode}
          onChangeStudyMode={setStudyMode}
          onStart={handleStart}
          showProgramSelector={!pinned}
        />
      )}

      {phase === "session" && (
        <FlashcardSession
          queue={sessionQueue}
          programId={programId}
          onEnd={handleSessionEnd}
        />
      )}

      {phase === "results" && lastResults && (
        <FlashcardResults
          results={lastResults}
          weakCount={getWeakCount()}
          onStudyWeak={handleStudyWeak}
          onNewSession={handleBackToMenu}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </div>
  );
}

function FlashcardPageWithUrlProgram() {
  const searchParams = useSearchParams();
  const { programId, setProgramId } = useProgram();
  const requestedProgram = normalizeProgramId(searchParams.get("program"));
  const appliedParamRef = useRef<ProgramId | null>(null);

  useEffect(() => {
    if (requestedProgram && appliedParamRef.current !== requestedProgram) {
      appliedParamRef.current = requestedProgram;
      setProgramId(requestedProgram);
    }
  }, [requestedProgram, setProgramId]);

  // Remount when the URL-selected pathway changes so an in-progress session
  // cannot retain cards from the previous program.
  return (
    <FlashcardPageContent
      key={requestedProgram ?? "shared"}
      programId={programId}
      onChangeProgramId={setProgramId}
    />
  );
}

/**
 * `program` pins the pathway, for routes that are a fixed slice of practice —
 * /radio is the phraseology chapter. Without it the pathway comes from shared
 * ProgramContext (overridable by `?program=`), which needs the Suspense boundary below.
 */
export function FlashcardScreen({ program }: { program?: ProgramId } = {}) {
  if (program) {
    return (
      <FlashcardPageContent
        key={program}
        programId={program}
        onChangeProgramId={() => {}}
        pinned
      />
    );
  }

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
      <FlashcardPageWithUrlProgram />
    </Suspense>
  );
}
