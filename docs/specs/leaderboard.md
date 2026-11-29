# Leaderboard

Tracking issue: [#50](https://github.com/bradreimer/floppy-schnauzer/issues/50).

## Purpose

This spec defines how scores are saved with a name, a date, and a time, and how the game shows the
top 3 scores this week, this year, and all time. The server keeps the scores, so everyone who
plays on one server sees the same lists. How they're stored is in
[ADR-005](../adr/ADR-005-scores-in-a-file-on-a-volume.md).

Think of it as a scoreboard on the wall of an arcade: anyone who sets a good score writes their
name on it, and everyone who walks in sees it.

```text
 round ends ─▶ GET /api/scores/top ─▶ makes a list? ─no──▶ game over, as before
                                           │ yes
                                           ▼
                              name field ─▶ Save ─▶ POST /api/scores ─▶ updated lists
                                    │
                                    └─▶ Skip ─▶ nothing is sent
```

## User story

As a player, I want to type my name after a good round and see it on the top 3 lists for this
week, this year, and all time, so that I can compare my scores with everyone who plays on this
server.

## Goals

- Each saved score keeps the player's name, the score, and the date and time it was saved.
- The three lists come from one rule: the 3 highest scores of the period, ties to the earlier.
- The game still plays when the server can't save or list scores.

## Non-goals

- Accounts, sign-in, or proving that a score is real. Anyone who can reach the API can post a
  score. This is a known risk, accepted on 2026-11-29 for a small game on a home server.
- More than 3 entries per list, a separate scores page, or editing or deleting a score in the game.
- Profanity filtering.

## Requirements

### Periods

All times are UTC, set by the server when it receives a score. The client never sends a time.

| List | Holds scores saved since |
| --- | --- |
| This week | Monday 00:00 UTC of the current week |
| This year | 1 January 00:00 UTC of the current year |
| All time | The first score |

Each list holds up to 3 entries (`LEADERBOARD_SIZE`), ranked by score, high to low, then by the
earlier time.

### The API

- `GET /api/scores/top` returns `{ "week": [...], "year": [...], "allTime": [...] }`. Each entry is
  `{ "name": "Rex", "score": 12, "achievedAt": "2026-11-29T06:18:42+00:00" }`.
- `POST /api/scores` takes `{ "name": "Rex", "score": 12 }`. It answers 201 with the updated lists,
  or 400 with `{ "error": "..." }` when:
  - the name, after trimming, is empty, longer than 12 characters (`MAX_NAME_LENGTH`), or holds a
    control character; or
  - the score is missing or isn't a whole number from 0 to 9,999.
- The ranking is `Leaderboard.Top` in `apps/server/src/FloppySchnauzer.Api/Scores/`, and the checks
  are `ScoreRules`.

### Storage

- Each score is one line of JSON appended to `scores.jsonl`. The path is the `Scores:Path`
  setting: `/data/scores.jsonl` in the image, and `data/scores.jsonl` under the server project
  when it runs from source.
- The server reads the file once, on the first request, and keeps the scores in memory. A line it
  can't read, or that breaks the rules above, is skipped.
- `/data` is a Docker volume. Mount a named volume there to keep scores when the container is
  replaced.

### The game

- At start-up, the game loads the top lists. The start screen shows them in three columns, "THIS
  WEEK", "THIS YEAR", and "ALL TIME", from y = 270. Each entry shows "1. Name" and, below it,
  "score · date", such as "12 · Nov 29, 2026". An empty list shows "No scores yet".
- When a round ends, the game loads the lists again. If the score is above 0 and would enter at
  least one list (`qualifies` in `game/leaderboard.ts`), a form opens below the game-over panel:
  "Top score! Your name", a text field, Save, and Skip. A tie with the third entry doesn't enter.
- The field is an HTML `<input>`, so a phone opens its keyboard. It's filled with the name saved
  last time in `localStorage` under `floppy-schnauzer.playerName`.
- Save, or Enter, sends the score and closes the form. An empty name keeps the form open. Skip, or
  Escape, closes it and sends nothing.
- While the form is open, a tap or Space on the game doesn't restart the round, and Space typed in
  the field is a space.
- Once the form closes, the game-over screen shows the play-again prompt and the lists, from
  y = 485.
- When the server can't be reached or answers badly, the lists show "Scores unavailable", no form
  opens, and the best score in this browser still saves as before.
- Names are drawn on the canvas as text, never as HTML, squeezed to fit a 124 px column.

## Acceptance criteria

- The week, year, and all-time lists each hold the 3 highest scores of their period, with week and
  year boundaries at 00:00 UTC (`LeaderboardTests`).
- Equal scores rank the earlier one first (`LeaderboardTests`).
- A posted score is saved with the server's time and shows in the lists; a score from last week
  leaves the week list (`ScoreEndpointsTests`).
- A bad name or score is rejected with 400 (`ScoreRulesTests`, `ScoreEndpointsTests`).
- Scores are read back from the file by a new store, and unreadable lines are skipped
  (`ScoreStoreTests`).
- A score qualifies only when it's above 0 and beats the third entry of a full list
  (`game/leaderboard.test.ts`).
- The name field opens with the last name, closes with the trimmed name on Save, stays open on an
  empty name, and closes with no name on Skip or Escape (`platform/name-entry.test.ts`).
- Space typed in a form field doesn't flap (`platform/input.test.ts`).
- The API client returns null when the server fails or answers with the wrong shape
  (`platform/scores-api.test.ts`).
- The screens show three columns, "No scores yet", "Scores unavailable", and no lists while the
  form is open (`platform/screens.test.ts`, `platform/ui.test.ts`).

Checked by hand on 2026-11-29 in Chromium on Xvfb: a score of 2 opened the form, "Sir Rex" with a
space saved, and the lists showed it. In a container with a named volume on `/data`, a score
posted to one container was listed by the next one.

## Open questions

1. The week and year start at 00:00 UTC, not at the player's midnight. For a player in UTC−8, a
   new week starts at 16:00 on Sunday. Change it only if players notice.
2. The file grows by about 80 bytes per saved score and is read whole at start-up. At 100,000
   scores that's about 8 MB. Not measured yet; revisit if a server gets that busy.
