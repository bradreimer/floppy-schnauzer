import { PERIODS, type Period, type TopScores } from "../game/leaderboard";
import { canRestart, type Round } from "../game/round";

/** What the game knows about the top lists: still loading, unreachable, or the lists. */
export type Scores = TopScores | "loading" | "unavailable";

/** One list on screen: its title, and a name line and a detail line for each entry. */
export interface ScoreColumn {
  title: string;
  rows: { line: string; detail: string }[];
}

/** The top lists as the UI draws them. See docs/specs/leaderboard.md. */
export type ScoreBoard =
  { kind: "loading" } | { kind: "unavailable" } | { kind: "lists"; columns: ScoreColumn[] };

/** What the UI canvas shows. See docs/specs/screens.md. */
export type Screen =
  | { kind: "ready"; best: number; board: ScoreBoard }
  | { kind: "playing"; score: number }
  | {
      kind: "over";
      score: number;
      best: number;
      newBest: boolean;
      canRestart: boolean;
      /** True while the name field is open. The canvas leaves room for it. */
      entering: boolean;
      board: ScoreBoard;
    };

const TITLES: Record<Period, string> = {
  week: "THIS WEEK",
  year: "THIS YEAR",
  allTime: "ALL TIME"
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function describeScreen(round: Round, scores: Scores = "loading", entering = false): Screen {
  const { phase, game, bestAtRoundStart } = round;
  if (phase === "ready")
    return { kind: "ready", best: game.bestScore, board: describeBoard(scores) };
  if (phase === "playing") return { kind: "playing", score: game.score };
  return {
    kind: "over",
    score: game.score,
    best: game.bestScore,
    newBest: game.bestScore > bestAtRoundStart,
    canRestart: canRestart(round) && !entering,
    entering,
    board: describeBoard(scores)
  };
}

/** Turns the top lists into three columns: this week, this year, and all time. */
export function describeBoard(scores: Scores): ScoreBoard {
  if (scores === "loading" || scores === "unavailable") return { kind: scores };
  return {
    kind: "lists",
    columns: PERIODS.map(period => ({
      title: TITLES[period],
      rows: scores[period].map((entry, i) => ({
        line: `${i + 1}. ${entry.name}`,
        detail: `${entry.score} · ${formatScoreDate(entry.achievedAt)}`
      }))
    }))
  };
}

/** Formats an ISO 8601 time as its UTC date, such as "Nov 25, 2026". */
export function formatScoreDate(iso: string): string {
  const date = new Date(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}
