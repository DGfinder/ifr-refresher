"use client";
import { createContext, useContext, useState, useEffect, useRef, useCallback, type ReactNode } from "react";
import type { ProgramId } from "@/features/programs/model/types";
import { storage } from "@/platform/storage/idbStorage";

interface ProgramContextValue {
  programId: ProgramId;
  setProgramId: (id: ProgramId) => void;
}

const ProgramContext = createContext<ProgramContextValue | undefined>(undefined);
const STORAGE_KEY = "ifrProgramId";

const LEGACY_PROGRAM_MAP: Record<string, ProgramId> = {
  cheat_sheet: "cheat_sheet",
  instrument_rating: "instrument_rating",
  ipc_oral: "ipc_oral",
  phraseology: "phraseology",
  airline: "airline",
  // Seamless migration from retired DrillProgramId values
  ipc: "ipc_oral",
  airline_transition: "airline",
  godmode: "cheat_sheet",
  god_mode: "cheat_sheet",
  custom: "cheat_sheet",
};

export function normalizeProgramId(raw: string | null | undefined): ProgramId | null {
  if (!raw) return null;
  return LEGACY_PROGRAM_MAP[raw] ?? null;
}

export function ProgramProvider({ children }: { children: ReactNode }) {
  const [programId, setProgramIdState] = useState<ProgramId>("cheat_sheet");
  const hasUserMutationRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await storage.get<string>(STORAGE_KEY);
      if (cancelled) return;
      const normalized = normalizeProgramId(stored);
      if (normalized && !hasUserMutationRef.current) {
        setProgramIdState(normalized);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setProgramId = useCallback((id: ProgramId) => {
    hasUserMutationRef.current = true;
    setProgramIdState(id);
    storage.set(STORAGE_KEY, id).catch(console.error);
  }, []);

  return (
    <ProgramContext.Provider value={{ programId, setProgramId }}>
      {children}
    </ProgramContext.Provider>
  );
}

export function useProgram() {
  const context = useContext(ProgramContext);
  if (!context) throw new Error("useProgram must be used within ProgramProvider");
  return context;
}
