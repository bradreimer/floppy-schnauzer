import { describe, expect, it, vi } from "vitest";

import { fetchTopScores, parseTopScores, submitScore, type FetchFn } from "./scores-api";

const rex = { name: "Rex", score: 12, achievedAt: "2026-11-25T12:00:00+00:00" };
const body = { week: [rex], year: [rex], allTime: [rex] };
const answer = (status: number, json: unknown): FetchFn =>
  vi.fn(() => Promise.resolve(new Response(JSON.stringify(json), { status })));

describe("fetchTopScores", () => {
  it("returns the three lists", async () => {
    await expect(fetchTopScores(answer(200, body))).resolves.toEqual(body);
  });

  it("returns null when the server fails or can't be reached", async () => {
    await expect(fetchTopScores(answer(500, {}))).resolves.toBeNull();
    await expect(
      fetchTopScores(() => Promise.reject(new TypeError("offline")))
    ).resolves.toBeNull();
  });
});

describe("submitScore", () => {
  it("posts the name and score, and returns the updated lists", async () => {
    const fetchFn = answer(201, body);
    await expect(submitScore("Rex", 12, fetchFn)).resolves.toEqual(body);
    expect(fetchFn).toHaveBeenCalledWith("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Rex", score: 12 })
    });
  });

  it("returns null when the server rejects the score", async () => {
    await expect(submitScore("", 12, answer(400, { error: "bad" }))).resolves.toBeNull();
  });
});

describe("parseTopScores", () => {
  it("rejects a missing list or a bad entry", () => {
    expect(parseTopScores({ week: [], year: [] })).toBeNull();
    expect(parseTopScores({ ...body, week: [{ ...rex, score: "12" }] })).toBeNull();
    expect(parseTopScores({ ...body, year: [{ ...rex, achievedAt: "soon" }] })).toBeNull();
    expect(parseTopScores(null)).toBeNull();
  });

  it("keeps only the known fields", () => {
    expect(parseTopScores({ ...body, allTime: [{ ...rex, extra: 1 }] })).toEqual(body);
  });
});
