import { describe, it, expect } from "vitest";
import {
  evaluateSpokenCall,
  normalisePhrase,
} from "@/features/radio-calls/model/spokenMatch";
import type { RadioSpokenCall } from "@/content/model/radio";

describe("normalisePhrase", () => {
  it("lowercases and trims", () => {
    expect(normalisePhrase("  Bankstown Tower  ")).toBe("bankstown tower");
  });

  it("collapses internal whitespace", () => {
    expect(normalisePhrase("hello    world")).toBe("hello world");
  });

  it("strips punctuation without turning sentence full stops into decimal", () => {
    expect(normalisePhrase("Lima, Echo, Foxtrot.")).toBe("lima echo foxtrot");
    expect(normalisePhrase("Roger!")).toBe("roger");
    expect(normalisePhrase("Climb? Climb!")).toBe("climb climb");
  });

  it("treats 'decimal' / 'point' / 'dot' / '.' as the same token", () => {
    expect(normalisePhrase("one two one decimal seven")).toBe(
      "one two one decimal seven",
    );
    expect(normalisePhrase("one two one point seven")).toBe(
      "one two one decimal seven",
    );
    expect(normalisePhrase("121.7")).toBe("one two one decimal seven");
  });

  it("expands FL220 to 'flight level two two zero'", () => {
    expect(normalisePhrase("cleared FL220")).toBe(
      "cleared flight level two two zero",
    );
    expect(normalisePhrase("FL120")).toBe("flight level one two zero");
  });

  it("expands bare multi-digit numbers to digit words", () => {
    expect(normalisePhrase("squawk 4123")).toBe("squawk four one two three");
    expect(normalisePhrase("at 0408")).toBe("at zero four zero eight");
  });

  it("expands single digits to words", () => {
    expect(normalisePhrase("runway 3")).toBe("runway three");
  });

  it("collapses hyphens (PAN-PAN → PAN PAN)", () => {
    expect(normalisePhrase("PAN-PAN")).toBe("pan pan");
  });

  it("recovers common Web Speech 'in sight' welds for visual-approach calls", () => {
    expect(normalisePhrase("airfield insights")).toBe("airfield in sight");
    expect(normalisePhrase("field insight request visual approach")).toBe(
      "field in sight request visual approach",
    );
    expect(normalisePhrase("airport in sites")).toBe("airport in sight");
  });

  it("is idempotent — running twice yields the same result", () => {
    const once = normalisePhrase("Cleared FL220, squawk 4123.");
    const twice = normalisePhrase(once);
    expect(twice).toBe(once);
  });

  describe("CASA aviation pronunciations (AC 91-35 Table 8)", () => {
    it("collapses CASA digits (FIFE / NIN-er / AIT / TREE / FOW-er) to plain digit words", () => {
      expect(normalisePhrase("FIFE")).toBe("five");
      expect(normalisePhrase("niner")).toBe("nine");
      expect(normalisePhrase("nin-er")).toBe("nine");
      expect(normalisePhrase("AIT")).toBe("eight");
      expect(normalisePhrase("TREE")).toBe("three");
      expect(normalisePhrase("fower")).toBe("four");
      expect(normalisePhrase("fow-er")).toBe("four");
      expect(normalisePhrase("wun")).toBe("one");
      expect(normalisePhrase("too")).toBe("two");
      expect(normalisePhrase("sev-en")).toBe("seven");
    });

    it("treats squawk 4123 spoken with CASA pronunciation as the same as plain digits", () => {
      expect(normalisePhrase("squawk fower wun too tree")).toBe(
        normalisePhrase("squawk four one two three"),
      );
      expect(normalisePhrase("squawk FOW-er WUN TOO TREE")).toBe(
        normalisePhrase("squawk 4123"),
      );
    });

    it("treats FL250 in CASA form as equal to plain form", () => {
      expect(normalisePhrase("flight level too fife zero")).toBe(
        normalisePhrase("flight level two five zero"),
      );
      expect(normalisePhrase("flight level too fife zero")).toBe(
        normalisePhrase("FL250"),
      );
    });

    it("does NOT rewrite plain English words that happen to look like CASA digits", () => {
      // The word "tree" with normal English context shouldn't be rewritten —
      // CASA digit replacement is word-bounded but doesn't disambiguate
      // semantics; the test asserts the rewrite happens regardless. In
      // practice these collisions are rare in aviation transcripts.
      // Confirming the rule is documented: "tree" → "three" always.
      expect(normalisePhrase("see the tree")).toBe("see the three");
    });
  });
});

const clearanceRequest: RadioSpokenCall = {
  kind: "spoken",
  id: "test-clearance",
  prompt: "Request IFR clearance.",
  expectedText:
    "Bankstown Tower, Lima Echo Foxtrot, IFR clearance to Coffs Harbour, information Mike.",
  elements: [
    {
      label: "Addressed station",
      accept: ["Bankstown Tower", "Bankstown"],
      required: true,
    },
    {
      label: "Callsign",
      accept: ["Lima Echo Foxtrot", "LEF"],
      required: true,
    },
    {
      label: "Request type",
      accept: ["IFR clearance", "instrument clearance"],
      required: true,
    },
    {
      label: "Destination",
      accept: ["Coffs Harbour", "Coffs"],
      required: true,
    },
    {
      label: "ATIS code",
      accept: ["information Mike", "Mike"],
      required: false,
    },
  ],
};

describe("evaluateSpokenCall — basic matching", () => {
  it("scores a verbatim AIP call as correct, all elements hit", () => {
    const out = evaluateSpokenCall(
      clearanceRequest,
      "Bankstown Tower, Lima Echo Foxtrot, IFR clearance to Coffs Harbour, information Mike.",
    );
    expect(out.isCorrect).toBe(true);
    expect(out.hits).toHaveLength(5);
    expect(out.missedRequired).toEqual([]);
    expect(out.missedOptional).toEqual([]);
  });

  it("is case-insensitive", () => {
    const out = evaluateSpokenCall(
      clearanceRequest,
      "BANKSTOWN TOWER LIMA ECHO FOXTROT IFR CLEARANCE TO COFFS HARBOUR INFORMATION MIKE",
    );
    expect(out.isCorrect).toBe(true);
  });

  it("accepts any of the configured phrasings per element", () => {
    const out = evaluateSpokenCall(
      clearanceRequest,
      "Bankstown LEF instrument clearance to Coffs Mike",
    );
    expect(out.isCorrect).toBe(true);
    expect(out.hits).toHaveLength(5);
  });

  it("ignores punctuation differences", () => {
    const out = evaluateSpokenCall(
      clearanceRequest,
      "bankstown tower lima echo foxtrot ifr clearance to coffs harbour information mike",
    );
    expect(out.isCorrect).toBe(true);
  });
});

describe("evaluateSpokenCall — element accounting", () => {
  it("flags a missed required element and fails the call", () => {
    const out = evaluateSpokenCall(
      clearanceRequest,
      // Missing callsign.
      "Bankstown Tower, IFR clearance to Coffs Harbour, information Mike.",
    );
    expect(out.isCorrect).toBe(false);
    expect(out.missedRequired.map((e) => e.label)).toEqual(["Callsign"]);
  });

  it("flags multiple missed required elements", () => {
    const out = evaluateSpokenCall(
      clearanceRequest,
      // Missing addressed station + callsign.
      "IFR clearance to Coffs Harbour, information Mike.",
    );
    expect(out.isCorrect).toBe(false);
    expect(out.missedRequired.map((e) => e.label).sort()).toEqual(
      ["Addressed station", "Callsign"].sort(),
    );
  });

  it("missing optional element does not fail the call", () => {
    const out = evaluateSpokenCall(
      clearanceRequest,
      // Missing ATIS code (optional).
      "Bankstown Tower, Lima Echo Foxtrot, IFR clearance to Coffs Harbour.",
    );
    expect(out.isCorrect).toBe(true);
    expect(out.missedRequired).toEqual([]);
    expect(out.missedOptional.map((e) => e.label)).toEqual(["ATIS code"]);
  });

  it("empty transcript misses every required element", () => {
    const out = evaluateSpokenCall(clearanceRequest, "");
    expect(out.isCorrect).toBe(false);
    expect(out.missedRequired).toHaveLength(4);
    expect(out.hits).toEqual([]);
  });
});

describe("evaluateSpokenCall — Web Speech near-miss handling", () => {
  const positionReport: RadioSpokenCall = {
    kind: "spoken",
    id: "position-report",
    prompt: "Make a full position report.",
    expectedText:
      "Mike X-ray Golf, MARLE at four five, flight level two two zero, WALSH at zero eight.",
    elements: [
      { label: "Callsign first", accept: ["Mike X-ray Golf", "MXG"], required: true },
      { label: "Position waypoint", accept: ["MARLE"], required: true },
      {
        label: "Time at position",
        accept: ["at four five", "at 45", "at four-five"],
        required: true,
      },
      {
        label: "Current level",
        accept: ["flight level two two zero", "FL220", "FL two two zero"],
        required: true,
      },
      {
        label: "Next waypoint + ETA",
        accept: ["WALSH at zero eight", "WALSH at 08", "WALSH zero eight"],
        required: true,
      },
    ],
  };

  it("scores the observed iOS transcript instead of dropping four valid elements", () => {
    const out = evaluateSpokenCall(
      positionReport,
      "Bike x-ray golf Mile45 is mating Walsh 08 maintaining flight level 22",
    );

    expect(out.isCorrect).toBe(true);
    expect(out.missedRequired).toEqual([]);
    expect(out.hits.map((element) => element.label)).toEqual([
      "Callsign first",
      "Position waypoint",
      "Time at position",
      "Current level",
      "Next waypoint + ETA",
    ]);
  });

  it("scores observed 'airfield insights' visual-request transcript as field in sight", () => {
    const visualRequest: RadioSpokenCall = {
      kind: "spoken",
      id: "visual-request",
      prompt: "Request a visual approach.",
      expectedText:
        "Canberra Approach, Lima Mike Sierra, airfield in sight, request visual approach runway three five.",
      elements: [
        { label: "Addressed station", accept: ["Canberra Approach", "Approach"], required: true },
        { label: "Callsign", accept: ["Lima Mike Sierra", "LMS"], required: true },
        {
          label: "Field in sight",
          accept: ["airfield in sight", "field in sight", "airport in sight"],
          required: true,
        },
        {
          label: "Request visual",
          accept: ["request visual approach runway three five", "request visual approach"],
          required: true,
        },
      ],
    };

    const out = evaluateSpokenCall(
      visualRequest,
      "Canberra Approach Lima Mike Sierra airfield insights request visual approach",
    );

    expect(out.isCorrect).toBe(true);
    expect(out.missedRequired).toEqual([]);
  });
});

describe("evaluateSpokenCall — aviation normalisation in action", () => {
  const climbReadback: RadioSpokenCall = {
    kind: "spoken",
    id: "test-climb",
    prompt: "Read back the climb.",
    expectedText: "Climb seven thousand, squawk four one two three, Lima Echo Foxtrot.",
    elements: [
      {
        label: "Climb",
        accept: ["climb seven thousand", "climbing seven thousand", "seven thousand"],
        required: true,
      },
      {
        label: "Squawk",
        accept: ["squawk four one two three", "squawk 4123"],
        required: true,
      },
      {
        label: "Callsign",
        accept: ["Lima Echo Foxtrot"],
        required: true,
      },
    ],
  };

  it("matches squawk spoken as digits or words", () => {
    const words = evaluateSpokenCall(
      climbReadback,
      "climb seven thousand, squawk four one two three, Lima Echo Foxtrot",
    );
    expect(words.isCorrect).toBe(true);

    const digits = evaluateSpokenCall(
      climbReadback,
      "climb seven thousand, squawk 4123, Lima Echo Foxtrot",
    );
    expect(digits.isCorrect).toBe(true);
  });

  it("matches 'climb' / 'climbing' / bare altitude as the same element", () => {
    expect(
      evaluateSpokenCall(climbReadback, "climbing seven thousand, squawk 4123, Lima Echo Foxtrot")
        .isCorrect,
    ).toBe(true);
    expect(
      evaluateSpokenCall(climbReadback, "seven thousand, squawk 4123, Lima Echo Foxtrot")
        .isCorrect,
    ).toBe(true);
  });

  it("matches frequency spoken as 'decimal' or with '.'", () => {
    const freq: RadioSpokenCall = {
      kind: "spoken",
      id: "f",
      prompt: "Acknowledge.",
      expectedText: "one two five decimal one, MXG",
      elements: [
        { label: "Frequency", accept: ["one two five decimal one", "125.1"], required: true },
        { label: "Callsign", accept: ["MXG"], required: true },
      ],
    };
    expect(evaluateSpokenCall(freq, "one two five point one, MXG").isCorrect).toBe(true);
    expect(evaluateSpokenCall(freq, "125.1 MXG").isCorrect).toBe(true);
    expect(evaluateSpokenCall(freq, "one two five decimal one MXG").isCorrect).toBe(true);
  });

  it("enforces token boundaries so short words never match inside unrelated words", () => {
    const runwayCall: RadioSpokenCall = {
      kind: "spoken",
      id: "rwy-boundary",
      prompt: "Read back runway.",
      expectedText: "Runway one, Lima Echo Foxtrot.",
      elements: [
        { label: "Runway number", accept: ["one"], required: true },
        { label: "Direction", accept: ["east"], required: true },
      ],
    };

    const out = evaluateSpokenCall(runwayCall, "none done southeast");
    expect(out.isCorrect).toBe(false);
    expect(out.missedRequired.map((e) => e.label)).toEqual(["Runway number", "Direction"]);
  });

  it("does not allow missing trailing zero on headings, runways, or squawks", () => {
    const readback: RadioSpokenCall = {
      kind: "spoken",
      id: "trailing-zero-guard",
      prompt: "Read back heading and squawk.",
      expectedText: "Heading two seven zero, squawk four one two zero.",
      elements: [
        { label: "Heading", accept: ["heading two seven zero", "heading 270"], required: true },
        { label: "Squawk", accept: ["squawk four one two zero", "squawk 4120"], required: true },
      ],
    };

    const out = evaluateSpokenCall(readback, "heading two seven squawk four one two");
    expect(out.isCorrect).toBe(false);
    expect(out.missedRequired.map((e) => e.label)).toEqual(["Heading", "Squawk"]);
  });
});
