"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import type { Section } from "@/content/model/section";
import type { DrillQuestion, DrillRating, DrillState, DrillStats, DrillFilter } from "@/features/drill/model/types";
import type { ProgramId } from "@/features/programs";
import { buildDrillQuestions, filterDrillQuestions } from "@/features/drill/model/buildDrillQuestions";
import { migrateQuestionIdMap } from "@/features/drill/model/questionIds";
import { storage } from "@/platform/storage/idbStorage";
import { useFSRS } from "./useFSRS";
import { recordStudyActivity } from "@/features/progress";

const STORAGE_KEY = "ifrDrill";

interface UseDrillOptions {
  sectionId?: string | null | undefined;
  moduleId?: string | null | undefined;
  filter?: DrillFilter | undefined;
  programId?: ProgramId | undefined;
  mode?: 'fsrs' | 'adaptive' | undefined;
}

interface UseDrillResult {
  allQuestions: DrillQuestion[];
  filteredQuestions: DrillQuestion[];
  getNextQuestion: () => DrillQuestion | null;
  stats: DrillState;
  updateRating: (questionId: string, rating: DrillRating) => void;
  getWeakCount: () => number;
  getSeenCount: () => number;
}

/**
 * Migrate old stats with "qa-N" IDs to new "legacy_qa-N" format
 */
function migrateStats(stats: DrillState): DrillState {
  const migrated: DrillState = {};
  let needsMigration = false;

  for (const [key, value] of Object.entries(stats)) {
    // Check if this is an old format ID (contains :qa- but not :legacy_qa-)
    if (key.includes(":qa-") && !key.includes(":legacy_qa-")) {
      const newKey = key.replace(":qa-", ":legacy_qa-");
      migrated[newKey] = { ...value, questionId: newKey };
      needsMigration = true;
    } else {
      migrated[key] = value;
    }
  }

  return needsMigration ? migrated : stats;
}

export function useDrill(
  sections: Section[],
  options: UseDrillOptions = {}
): UseDrillResult {
  const { sectionId, moduleId, filter, programId, mode = 'adaptive' } = options;

  const [stats, setStats] = useState<DrillState>({});
  const [isHydrated, setIsHydrated] = useState(false);
  const hasUserMutationRef = useRef(false);
  const lastServedIdRef = useRef<string | null>(null);

  const { migrateAgainst, rateCard, getDueCards, getNewCards } = useFSRS();

  // Build all questions from sections (memoised: stable as long as sections
  // is stable, which it is for the bundled registry).
  const allQuestions = useMemo(() => {
    return buildDrillQuestions(sections);
  }, [sections]);

  // Load stats from IndexedDB on mount, run both legacy migrations (kind
  // rename, then content-derived id remap), then ask the FSRS store to
  // remap its own keys against the same questions.
  useEffect(() => {
    (async () => {
      try {
        const stored = await storage.get<DrillState>(STORAGE_KEY);
        let migrated: DrillState = stored ? migrateStats(stored) : {};
        if (Object.keys(migrated).length > 0) {
          const { record, changed } = migrateQuestionIdMap(migrated, allQuestions);
          migrated = record as DrillState;
          // Restore the questionId field on each entry to match the new key.
          for (const [key, value] of Object.entries(migrated)) {
            if (value.questionId !== key) migrated[key] = { ...value, questionId: key };
          }
          if (changed || migrated !== stored) {
            await storage.set(STORAGE_KEY, migrated);
          }
        }
        setStats(migrated);
      } catch {
        // Ignore storage errors
      }
      setIsHydrated(true);
      // FSRS keys live in a separate store; migrate them against the same
      // question list once on mount. Fire-and-forget — the next FSRS access
      // will see the migrated store.
      migrateAgainst(allQuestions).catch(() => {
        // Ignore — original store still readable.
      });
    })();
  }, [allQuestions, migrateAgainst]);

  // Persist stats to IndexedDB only after an explicit user rating mutation
  // (avoids overwriting persisted stats from concurrent mounts/tabs on hydration).
  useEffect(() => {
    if (!isHydrated || !hasUserMutationRef.current) return;
    storage.set(STORAGE_KEY, stats).catch(() => {
      // Ignore storage errors
    });
  }, [stats, isHydrated]);

  // Filter questions by section, module, program, and DrillFilter
  const filteredQuestions = useMemo(() => {
    return filterDrillQuestions(allQuestions, {
      sectionId,
      moduleId,
      filter,
      programId,
    });
  }, [allQuestions, sectionId, moduleId, filter, programId]);

  // Update rating for a question
  const updateRating = useCallback((questionId: string, rating: DrillRating) => {
    hasUserMutationRef.current = true;
    setStats((prev) => {
      const existing = prev[questionId] || {
        questionId,
        seenCount: 0,
        gotItCount: 0,
        unsureCount: 0,
        lastSeen: "",
      };

      const updated: DrillStats = {
        ...existing,
        seenCount: existing.seenCount + 1,
        gotItCount: existing.gotItCount + (rating === "got-it" ? 1 : 0),
        unsureCount: existing.unsureCount + (rating === "unsure" ? 1 : 0),
        lastSeen: new Date().toISOString(),
      };

      return { ...prev, [questionId]: updated };
    });

    // Record study activity for unified streak
    recordStudyActivity().catch(console.error);

    // Also update FSRS card when in FSRS mode
    if (mode === 'fsrs') {
      const fsrsRating = rating === 'got-it' ? 'good' : 'again';
      rateCard(questionId, fsrsRating).catch(console.error);
    }
  }, [mode, rateCard]);

  // Get next question using the selection algorithm
  const getNextQuestion = useCallback((): DrillQuestion | null => {
    const candidates = filteredQuestions;
    if (candidates.length === 0) return null;

    const pickAvoidingRepeat = (pool: DrillQuestion[]): DrillQuestion | null => {
      if (pool.length === 0) return null;
      const nonRepeat =
        pool.length > 1 && lastServedIdRef.current
          ? pool.filter((q) => q.id !== lastServedIdRef.current)
          : pool;
      const source = nonRepeat.length > 0 ? nonRepeat : pool;
      const chosen = source[Math.floor(Math.random() * source.length)] ?? null;
      if (chosen) lastServedIdRef.current = chosen.id;
      return chosen;
    };

    // FSRS mode: serve most-overdue due card first (avoiding immediate repeat)
    if (mode === "fsrs") {
      const dueCards = getDueCards(candidates);
      if (dueCards.length > 0) {
        const chosen =
          dueCards.find((q) => q.id !== lastServedIdRef.current) ?? dueCards[0] ?? null;
        if (chosen) lastServedIdRef.current = chosen.id;
        return chosen;
      }
      // Fall back to new cards if nothing due
      const newCards = getNewCards(candidates);
      if (newCards.length > 0) {
        return pickAvoidingRepeat(newCards);
      }
      // Fall back to any card
      return pickAvoidingRepeat(candidates);
    }

    // Adaptive mode (default)
    // 1. Unseen questions first
    const unseen = candidates.filter((q) => {
      const s = stats[q.id];
      return !s || s.seenCount === 0;
    });
    if (unseen.length > 0) {
      return pickAvoidingRepeat(unseen);
    }

    // 2. Weak questions (unsure > gotIt)
    const withScores = candidates.map((q) => {
      const s = stats[q.id] ?? { gotItCount: 0, unsureCount: 0 };
      return { question: q, weakness: s.unsureCount - s.gotItCount };
    });

    const maxWeakness = Math.max(...withScores.map((x) => x.weakness));
    const weakest = withScores
      .filter((x) => x.weakness === maxWeakness)
      .map((x) => x.question);

    // 3. Random among ties, avoiding back-to-back repeats
    return pickAvoidingRepeat(weakest);
  }, [filteredQuestions, stats, mode, getDueCards, getNewCards]);

  // Get count of weak questions (unsure > gotIt)
  const getWeakCount = useCallback((): number => {
    return filteredQuestions.filter((q) => {
      const s = stats[q.id];
      if (!s) return false;
      return s.unsureCount > s.gotItCount;
    }).length;
  }, [filteredQuestions, stats]);

  // Get count of seen questions
  const getSeenCount = useCallback((): number => {
    return filteredQuestions.filter((q) => {
      const s = stats[q.id];
      return s && s.seenCount > 0;
    }).length;
  }, [filteredQuestions, stats]);

  return {
    allQuestions,
    filteredQuestions,
    getNextQuestion,
    stats,
    updateRating,
    getWeakCount,
    getSeenCount,
  };
}
