import { describe, expect, it } from "vitest";

import { cleanName, qualifies, type ScoreEntry, type TopScores } from "./leaderboard";

const entry = (score: number): ScoreEntry => ({
  name: "Rex",
  score,
  achievedAt: "2026-11-25T12:00:00+00:00"
});
const full = (...scores: number[]) => scores.map(entry);
const top = (week: ScoreEntry[], year: ScoreEntry[], allTime: ScoreEntry[]): TopScores => ({
  week,
  year,
  allTime
});

describe("qualifies", () => {
  it("never lets a score of 0 in", () => {
    expect(qualifies(0, top([], [], []))).toBe(false);
  });

  it("lets any score above 0 into a list with a free place", () => {
    const allFull = full(50, 40, 30);
    expect(qualifies(1, top(full(9, 8), allFull, allFull))).toBe(true);
  });

  it("lets a score in only when it beats the lowest of a full list", () => {
    const lists = top(full(9, 8, 7), full(20, 15, 10), full(50, 40, 30));
    expect(qualifies(8, lists)).toBe(true);
    expect(qualifies(7, lists)).toBe(false);
  });
});

describe("cleanName", () => {
  it("trims the name", () => {
    expect(cleanName("  Rex  ")).toBe("Rex");
  });

  it("accepts 12 characters and rejects 13", () => {
    expect(cleanName("TwelveChars!")).toBe("TwelveChars!");
    expect(cleanName("ThirteenChars")).toBeNull();
  });

  it("rejects an empty name and control characters", () => {
    expect(cleanName("   ")).toBeNull();
    expect(cleanName("Tab\there")).toBeNull();
  });
});
