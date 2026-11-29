import type { ScoreStorage } from "./best-score";

export const PLAYER_NAME_KEY = "floppy-schnauzer.playerName";

/** The name typed last time, to fill in the name field. Blocked storage gives an empty name. */
export function loadPlayerName(storage: ScoreStorage | null): string {
  try {
    return storage?.getItem(PLAYER_NAME_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Remembers the name for the next top score. A failed write is ignored. */
export function savePlayerName(storage: ScoreStorage | null, name: string): void {
  try {
    storage?.setItem(PLAYER_NAME_KEY, name);
  } catch {
    // The name field just starts empty next time.
  }
}
