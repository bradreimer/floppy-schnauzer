import { describe, expect, it } from "vitest";

import { loadPlayerName, PLAYER_NAME_KEY, savePlayerName } from "./player-name";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value)
  };
}

describe("player name", () => {
  it("remembers the last name", () => {
    const storage = memoryStorage();
    savePlayerName(storage, "Rex");
    expect(storage.getItem(PLAYER_NAME_KEY)).toBe("Rex");
    expect(loadPlayerName(storage)).toBe("Rex");
  });

  it("starts empty when there's no name or storage is blocked", () => {
    expect(loadPlayerName(memoryStorage())).toBe("");
    expect(loadPlayerName(null)).toBe("");
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      }
    };
    expect(loadPlayerName(blocked)).toBe("");
    expect(() => savePlayerName(blocked, "Rex")).not.toThrow();
  });
});
