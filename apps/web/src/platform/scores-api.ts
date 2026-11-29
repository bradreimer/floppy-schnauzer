import { PERIODS, type ScoreEntry, type TopScores } from "../game/leaderboard";

/** The part of fetch the client uses, so a test can pass a fake. */
export type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

const browserFetch: FetchFn = (url, init) => fetch(url, init);

/** Loads the top lists. Returns null when the server can't be reached or answers badly. */
export async function fetchTopScores(fetchFn: FetchFn = browserFetch): Promise<TopScores | null> {
  try {
    const response = await fetchFn("/api/scores/top");
    return response.ok ? parseTopScores(await response.json()) : null;
  } catch {
    return null;
  }
}

/**
 * Saves a named score. The server sets the date and time. Returns the updated top lists, or null
 * when the score wasn't saved.
 */
export async function submitScore(
  name: string,
  score: number,
  fetchFn: FetchFn = browserFetch
): Promise<TopScores | null> {
  try {
    const response = await fetchFn("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, score })
    });
    return response.ok ? parseTopScores(await response.json()) : null;
  } catch {
    return null;
  }
}

/** Checks the shape of the server's answer. Anything unexpected counts as no answer. */
export function parseTopScores(value: unknown): TopScores | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const top: Partial<TopScores> = {};
  for (const period of PERIODS) {
    const list = record[period];
    if (!Array.isArray(list) || !list.every(isEntry)) return null;
    top[period] = list.map(({ name, score, achievedAt }) => ({ name, score, achievedAt }));
  }
  return top as TopScores;
}

function isEntry(value: unknown): value is ScoreEntry {
  if (typeof value !== "object" || value === null) return false;
  const { name, score, achievedAt } = value as Record<string, unknown>;
  return (
    typeof name === "string" &&
    Number.isInteger(score) &&
    typeof achievedAt === "string" &&
    !Number.isNaN(Date.parse(achievedAt))
  );
}
