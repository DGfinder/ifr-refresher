import { describe, it, expect } from "vitest";
import { sections, airlineTransitionSections } from "@/content/registry/sections";
import { allPracticeSections, practiceSections } from "@/content/practice";
import { buildDrillQuestions, filterDrillQuestions } from "@/features/drill/model/buildDrillQuestions";
import { STUDY_PROGRAMS, normalizeProgramId } from "@/features/programs";
import { getQuizEligibleQuestions } from "@/features/quiz";

// ─── Data loading & integrity ─────────────────────────────────────────────────
// These tests validate the actual JSON data files load correctly and
// produce well-formed drill questions. They act as a canary for
// malformed data introduced during content editing.

describe("sections data loading", () => {
  it("loads at least 10 sections", () => {
    expect(sections.length).toBeGreaterThanOrEqual(10);
  });

  it("every section has required fields", () => {
    for (const section of sections) {
      expect(section.sectionId, `sectionId missing in ${JSON.stringify(section).slice(0, 80)}`).toBeTruthy();
      expect(section.sectionTitle).toBeTruthy();
      expect(Array.isArray(section.modules)).toBe(true);
      expect(Array.isArray(section.categories)).toBe(true);
    }
  });

  it("every module has required fields", () => {
    for (const section of sections) {
      for (const studyModule of section.modules) {
        expect(studyModule.id, `module.id missing in section ${section.sectionId}`).toBeTruthy();
        expect(studyModule.title).toBeTruthy();
        expect(Array.isArray(studyModule.content)).toBe(true);
      }
    }
  });

  it("no two sections share a sectionId", () => {
    const ids = sections.map((s) => s.sectionId);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("no two modules share an id within the same section", () => {
    for (const section of sections) {
      const ids = section.modules.map((m) => m.id);
      const unique = new Set(ids);
      expect(unique.size).toBe(ids.length);
    }
  });
});

describe("buildDrillQuestions from real data", () => {
  const questions = buildDrillQuestions(sections);

  it("produces questions from all sections", () => {
    expect(questions.length).toBeGreaterThan(100);
  });

  it("every question has a non-empty prompt", () => {
    const empty = questions.filter((q) => !q.prompt || q.prompt.trim() === "");
    expect(empty.length).toBe(0);
  });

  it("every question has a non-empty answer", () => {
    const empty = questions.filter((q) => !q.answer || q.answer.trim() === "");
    expect(empty.length).toBe(0);
  });

  it("all question IDs are unique", () => {
    const ids = questions.map((q) => q.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("every question has a known kind", () => {
    const validKinds = new Set(["legacy_qa", "ipc", "airline", "trap", "numeric"]);
    const invalid = questions.filter((q) => !validKinds.has(q.kind));
    expect(invalid).toHaveLength(0);
  });

  it("every question has a sectionId and moduleId", () => {
    const missing = questions.filter((q) => !q.sectionId || !q.moduleId);
    expect(missing).toHaveLength(0);
  });

  it("questions with distractors have 1 (true/false) or 3 (MCQ)", () => {
    const withDistractors = questions.filter((q) => q.distractors !== undefined);
    for (const q of withDistractors) {
      expect([1, 3], `Question ${q.id} has ${q.distractors!.length} distractors`).toContain(q.distractors!.length);
    }
  });
});

describe("Airline Transition progression pathway", () => {
  const allQuestions = buildDrillQuestions(allPracticeSections);

  it("keeps baseline programs strictly scoped to source baseline items", () => {
    const baselineSectionIds = new Set(practiceSections.map((s) => s.sectionId));
    const baselineQuestions = filterDrillQuestions(allQuestions, { programId: "cheat_sheet" });
    expect(baselineQuestions.length).toBeGreaterThan(100);
    expect(baselineQuestions.every((q) => baselineSectionIds.has(q.sectionId))).toBe(true);
  });

  it("exposes Airline Transition flashcards and authored MCQs in the airline pathway", () => {
    const airlineIds = new Set(airlineTransitionSections.map((s) => s.sectionId));
    expect(STUDY_PROGRAMS.some((p) => p.id === "airline")).toBe(true);

    const airlineQuestions = filterDrillQuestions(allQuestions, { programId: "airline" });
    expect(airlineQuestions.length).toBeGreaterThan(100);
    expect(airlineQuestions.every((q) => airlineIds.has(q.sectionId))).toBe(true);

    const quizEligible = getQuizEligibleQuestions(airlineQuestions);
    expect(quizEligible.length).toBeGreaterThanOrEqual(20);
  });

  it("migrates legacy DrillProgramId values cleanly", () => {
    expect(normalizeProgramId("ipc")).toBe("ipc_oral");
    expect(normalizeProgramId("airline_transition")).toBe("airline");
    expect(normalizeProgramId("airline")).toBe("airline");
    expect(normalizeProgramId("godmode")).toBe("cheat_sheet");
    expect(normalizeProgramId("custom")).toBe("cheat_sheet");
    expect(normalizeProgramId("unknown")).toBeNull();
  });
});
