# ADR-005: Scores are kept in a file on a Docker volume

## Status

Accepted

## Context

[#50](https://github.com/bradreimer/floppy-schnauzer/issues/50) asks for named scores with a date
and time, and top 3 lists for this week, this year, and all time. On 2026-11-29 the maintainer
chose to keep them on the server, shared by everyone who plays on it, not in each browser. Until
now the server held no state, and the image ran as a non-root user with nowhere to write.

The load is small: one score per round, from a few players. Each list needs at most every score
saved, filtered by time and sorted.

## Decision

- The server appends each score as one line of JSON to `scores.jsonl` (`ScoreStore` in
  `apps/server/src/FloppySchnauzer.Api/Scores/`). It reads the file once and keeps the scores in
  memory. A lock serializes reads and writes.
- The ranking is a pure function, `Leaderboard.Top(entries, now)`, so it's tested with plain data
  and a fixed time.
- The image sets `Scores__Path=/data/scores.jsonl`, creates `/data` owned by the app user, and
  declares it a volume. The compose file mounts a named volume, `scores`, there.
- The clock is a `TimeProvider`, so tests set the time.

## Alternatives considered

- **SQLite.** A real database with queries and indexes. Set aside because it adds a package with a
  native library to the image, for a table that a sorted list handles. Worth it if scores need
  queries that a list can't serve, or the file grows past about 10 MB.
- **A hosted database, such as PostgreSQL.** Set aside because it needs a second container, and
  [ADR-002](ADR-002-one-container-serves-the-built-game.md) ships one.
- **`localStorage` in each browser.** No server work, but each browser would see only its own
  scores. The maintainer chose shared lists.

## Consequences

- No new package. The server has state for the first time: without a volume on `/data`, scores
  are lost when the container is replaced.
- Memory and start-up time grow with the number of scores, about 80 bytes each on disk. This is
  fine for thousands of scores and not measured beyond that.
- One server process owns the file. Running two replicas against one volume would lose writes.
- Anyone who can reach the server can post a score; nothing proves it was played.
