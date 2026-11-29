import { describe, expect, it } from "vitest";

import { createInitialState, type GameState } from "../game/physics";
import type { Phase, Round } from "../game/round";
import type { TopScores } from "../game/leaderboard";
import { describeBoard, describeScreen, formatScoreDate } from "./screens";

const round = (
  phase: Phase,
  game: Partial<GameState> = {},
  bestAtRoundStart = 0,
  sinceOver = 0
): Round => ({
  phase,
  game: { ...createInitialState(), ...game },
  bestAtRoundStart,
  sinceOver
});

describe("describeScreen", () => {
  it("shows the ready screen, with the saved best, before the first round", () => {
    expect(describeScreen(round("ready", { bestScore: 7 }))).toEqual({
      kind: "ready",
      best: 7,
      board: { kind: "loading" }
    });
  });

  it("shows the score during a round", () => {
    expect(describeScreen(round("playing", { score: 3 }))).toEqual({ kind: "playing", score: 3 });
  });

  it("shows a new best only when the round beat the best it started with", () => {
    expect(describeScreen(round("over", { score: 9, bestScore: 9, gameOver: true }, 7))).toEqual({
      kind: "over",
      score: 9,
      best: 9,
      newBest: true,
      canRestart: false,
      entering: false,
      board: { kind: "loading" }
    });
    const tied = round("over", { score: 7, bestScore: 7, gameOver: true }, 7);
    expect(describeScreen(tied)).toMatchObject({ newBest: false });
  });

  it("offers a restart only once the restart delay has passed", () => {
    const over = (sinceOver: number) =>
      describeScreen(round("over", { gameOver: true }, 0, sinceOver));
    expect(over(0.1)).toMatchObject({ canRestart: false });
    expect(over(0.5)).toMatchObject({ canRestart: true });
  });
});

describe("the name field on the game-over screen", () => {
  it("holds back the restart while the name field is open", () => {
    const over = round("over", { gameOver: true }, 0, 1);
    expect(describeScreen(over, "loading", true)).toMatchObject({
      entering: true,
      canRestart: false
    });
  });
});

describe("describeBoard", () => {
  const rex = { name: "Rex", score: 12, achievedAt: "2026-11-25T12:00:00+00:00" };
  const fido = { name: "Fido", score: 9, achievedAt: "2026-01-01T00:00:00Z" };

  it("shows three columns, each entry with its rank, name, score, and date", () => {
    const top: TopScores = { week: [rex], year: [rex, fido], allTime: [] };
    expect(describeBoard(top)).toEqual({
      kind: "lists",
      columns: [
        { title: "THIS WEEK", rows: [{ line: "1. Rex", detail: "12 · Nov 25, 2026" }] },
        {
          title: "THIS YEAR",
          rows: [
            { line: "1. Rex", detail: "12 · Nov 25, 2026" },
            { line: "2. Fido", detail: "9 · Jan 1, 2026" }
          ]
        },
        { title: "ALL TIME", rows: [] }
      ]
    });
  });

  it("passes on loading and unavailable", () => {
    expect(describeBoard("loading")).toEqual({ kind: "loading" });
    expect(describeBoard("unavailable")).toEqual({ kind: "unavailable" });
  });

  it("formats the date in UTC", () => {
    expect(formatScoreDate("2026-12-31T23:30:00-05:00")).toBe("Jan 1, 2027");
  });
});
