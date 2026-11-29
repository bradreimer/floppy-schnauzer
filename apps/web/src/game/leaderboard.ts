import { LEADERBOARD_SIZE, MAX_NAME_LENGTH } from "./config";

/** One saved score, as the server returns it. achievedAt is an ISO 8601 time in UTC. */
export interface ScoreEntry {
  name: string;
  score: number;
  achievedAt: string;
}

/** The three top lists, each ranked high to low. See docs/specs/leaderboard.md. */
export interface TopScores {
  week: ScoreEntry[];
  year: ScoreEntry[];
  allTime: ScoreEntry[];
}

export const PERIODS = ["week", "year", "allTime"] as const;
export type Period = (typeof PERIODS)[number];

/**
 * True when a round's score would enter at least one list: it's above 0, and some list has a free
 * place or a lowest score below it. A tie doesn't enter, because the earlier score ranks first.
 */
export function qualifies(score: number, top: TopScores): boolean {
  if (score <= 0) return false;
  return PERIODS.some(period => {
    const lowest = top[period][LEADERBOARD_SIZE - 1];
    return lowest === undefined || score > lowest.score;
  });
}

/**
 * Trims a typed name. Returns null for a name that's empty, longer than MAX_NAME_LENGTH, or holds
 * control characters, the same rules the server applies.
 */
export function cleanName(text: string): string | null {
  const name = text.trim();
  if (name.length === 0 || name.length > MAX_NAME_LENGTH) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f-\u009f]/.test(name)) return null;
  return name;
}
