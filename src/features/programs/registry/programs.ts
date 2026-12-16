import type { ProgramId, StudyProgram } from "@/features/programs/model/types";

/**
 * Programs slice the source IFR Cheat Sheet baseline into focused study
 * blocks, plus the Airline Transition pathway built upward from that floor.
 * Baseline pathways filter `levels: ["core"]` so they stay strictly scoped to
 * the source cheat-sheet baseline, while Airline Transition filters the
 * Part 121/135, Class A performance, Jet, and multi-crew CRM/TEM modules.
 */
export const STUDY_PROGRAMS: StudyProgram[] = [
  {
    id: "cheat_sheet",
    name: "IFR Baseline",
    description: "Every practice item drawn from the source IFR cheat sheet, across all baseline chapters.",
    recommendedUse: "Minimum floor for a general refresher, or when you want spaced repetition to choose for you.",
    filter: {
      kinds: ["legacy_qa"],
      levels: ["core"],
    },
  },
  {
    id: "instrument_rating",
    name: "Law & admin",
    description: "Part 61 definitions, the MOS, IPC validity, privileges, recency, equipment and general operational knowledge.",
    recommendedUse: "Use for the regulatory half of an oral — the questions with a CASR number behind them.",
    filter: {
      sectionIds: ["administrational", "general-operational-knowledge"],
      kinds: ["legacy_qa"],
      levels: ["core"],
    },
  },
  {
    id: "ipc_oral",
    name: "Procedures & approaches",
    description: "Preflight and fuel, departure, en route, holding and the full approaches chapter.",
    recommendedUse: "Use for the flying half of an oral — the sequences and numbers you brief.",
    filter: {
      sectionIds: ["preflight", "departure", "en-route", "holding", "approaches"],
      kinds: ["legacy_qa"],
      levels: ["core"],
    },
  },
  {
    id: "phraseology",
    name: "Radio calls",
    description:
      "Class G, D and C example calls from the cheat sheet, plus radiotelephony procedure from the CASA manual — read backs, position reports, surveillance and emergency phraseology.",
    recommendedUse: "Use to rehearse calls out loud. Say it, then reveal and compare.",
    filter: {
      sectionIds: [
        "phraseology",
        "radio-fundamentals",
        "radio-non-controlled-aerodromes",
        "radio-controlled-airspace",
        "radio-controlled-aerodromes",
        "radio-approach-and-departures",
        "radio-surveillance-services",
        "radio-area-control",
        "radio-distress-and-urgency",
      ],
      kinds: ["legacy_qa"],
      levels: ["core"],
    },
  },
  {
    id: "airline",
    name: "Airline Transition",
    description:
      "Performance Class A, Part 121/135 fuel/EDTO/MEL, swept-wing jet high-altitude ops, RVSM/LVO, and multi-crew CRM/TEM — built upward from the IFR baseline.",
    recommendedUse: "Step up after mastering the IFR Baseline for regional turboprop and Part 121 jet airline assessments.",
    filter: {
      sectionIds: [
        "performance-class-a",
        "part121-fuel-edto-mel",
        "jet-high-altitude-ops",
        "crm-tem-decision-making",
      ],
      kinds: ["airline", "legacy_qa", "trap", "numeric"],
      levels: ["airline"],
    },
  },
];

export function getProgramById(id: ProgramId): StudyProgram | undefined {
  return STUDY_PROGRAMS.find((p) => p.id === id);
}
