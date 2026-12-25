# Current status

## Current milestone

Version 0.7.1 is a patch release that changes how images are tagged and labeled
([#54](https://github.com/bradreimer/floppy-schnauzer/issues/54)). The game is the same as in 0.7.0.

Version 0.7, **Leaderboard**, released on 2026-11-29 as `v0.7.0`, the first tagged release. It
holds everything below: version 0.6, **Steady and shipped**, and the leaderboard
([#50](https://github.com/bradreimer/floppy-schnauzer/issues/50)). Version 0.6 was never tagged on its own, so
`v0.6.0` doesn't exist. Version 0.5 is merged, except the play-test run ([#24](https://github.com/bradreimer/floppy-schnauzer/issues/24)) and the art prompts ([#25](https://github.com/bradreimer/floppy-schnauzer/issues/25)), which need
the maintainer.

**Still not checked in a real browser:** the visual changes since version 0.3 and the sound on an
iPhone need the [play-test checklist](knowledge/play-test-checklist.md). Headless Chromium shows a
black WebGPU canvas, but a headed Chromium on Xvfb draws the game; see
[Screenshots](knowledge/screenshots.md).

## Completed

- [#54](https://github.com/bradreimer/floppy-schnauzer/issues/54) Only `main` moves `edge`. A release
  also moves `0.7`-style tags, never moves `latest` backwards, refuses a version that is already
  published, and creates the GitHub release. Images carry the standard OCI labels.
- [#50](https://github.com/bradreimer/floppy-schnauzer/issues/50) Scores are saved on the server with a name and a UTC date and time, and
  the game shows the top 3 this week, this year, and all time. A score that makes a list opens a
  name field. Scores live in `/data/scores.jsonl` on a volume
  ([ADR-005](adr/ADR-005-scores-in-a-file-on-a-volume.md)). 29 new server tests and 25 new web
  tests.

- [#48](https://github.com/bradreimer/floppy-schnauzer/issues/48) The README is for players: three screenshots, a one-command `docker run`
  install, how to play, links to the developer docs, and the license last. Docker and
  configuration moved to [Running in Docker](knowledge/running-in-docker.md).
- [#40](https://github.com/bradreimer/floppy-schnauzer/issues/40) Merges to `main` push `edge`; a `v*.*.*` tag on a commit that passed CI pushes
  that version and `latest`. `/api/health` reports the version. The first tag is `v0.7.0`.
- [#39](https://github.com/bradreimer/floppy-schnauzer/issues/39) The page is titled "Floppy Schnauzer", with a description and a dog-head icon. A
  start-up failure says WebGPU is missing only when it is, and asks for a reload otherwise.
- [#38](https://github.com/bradreimer/floppy-schnauzer/issues/38) Hashed files under `/assets/` are cached for a year and `index.html` is
  checked on every visit. Text is compressed: the script went from 11.7 KB to 5.7 KB with Brotli.
- [#37](https://github.com/bradreimer/floppy-schnauzer/issues/37) The image has a Docker health check: the server checks its own `/api/health`.
  A container built from it reported `healthy` within 30 s.
- [#36](https://github.com/bradreimer/floppy-schnauzer/issues/36) Presses are ignored for 0.5 s after game over, and the play-again prompt
  appears only then. In headless Chromium the prompt came 515 ms after the panel.
- [#35](https://github.com/bradreimer/floppy-schnauzer/issues/35) The round flow is pure: `game/round.ts` returns the next round and events, and
  `app.ts` only plays sounds and saves the best. 7 new tests cover start, flap, restart, and saving.
- [#34](https://github.com/bradreimer/floppy-schnauzer/issues/34) Pipes spawn by distance, so at most 4 exist and they're always 220 px apart.
  Before, a 10-minute round kept 99 pipes, the farthest 21,680 px off-screen.
- [#26](https://github.com/bradreimer/floppy-schnauzer/issues/26) The project is under the MIT License: `LICENSE`, the `license` field of each
  `package.json`, and the C# file header. An organization test keeps them in agreement.
- [#24](https://github.com/bradreimer/floppy-schnauzer/issues/24) The [play-test checklist](knowledge/play-test-checklist.md) lists 17 checks to run by
  hand. It hasn't been run yet, so the issue stays open.
- [#23](https://github.com/bradreimer/floppy-schnauzer/issues/23) `initWebGPU` no longer looks up `#ui` or reconfigures the context on resize. A pure
  `fitToWindow` computes the letterbox, and `layOutCanvases` applies it to both canvases.
- [#22](https://github.com/bradreimer/floppy-schnauzer/issues/22) `updatePhysics` takes its random number generator as an argument, so no test
  replaces `Math.random`.
- [#21](https://github.com/bradreimer/floppy-schnauzer/issues/21) Texture names have a type, so a misspelled name fails the type check.
- [#20](https://github.com/bradreimer/floppy-schnauzer/issues/20) The 7 textures load in parallel, and the debug log on each load is gone.
- [#19](https://github.com/bradreimer/floppy-schnauzer/issues/19) `ground.png` is 800 × 160 and 132 KB instead of 5856 × 704 and 4.1 MB, and an
  organization test checks that the asset table gives each PNG's real size.
- [#15](https://github.com/bradreimer/floppy-schnauzer/issues/15), [#16](https://github.com/bradreimer/floppy-schnauzer/issues/16), and [#17](https://github.com/bradreimer/floppy-schnauzer/issues/17) Space flaps, the best score is saved in
  `localStorage`, and the 2D UI canvas shows a start screen with the logo card, the score while
  you play, and a game-over panel drawn in code. `score-panel.png` was removed. Not in a release
  yet.
- [#13](https://github.com/bradreimer/floppy-schnauzer/issues/13) The collision box matches the
  schnauzer's art (64 × 31 px, rows 17 to 47 of the frame), so a pipe only ends the round when it
  touches what you see. A test keeps the box in sync with `schnauzer.png`.
- [#5](https://github.com/bradreimer/floppy-schnauzer/issues/5) through
  [#10](https://github.com/bradreimer/floppy-schnauzer/issues/10) The frame time is capped at
  0.05 s, the renderer reuses one vertex buffer, the paws end the round at the ground line
  (y = 620), the parallax scrolls by `dt` and stops at game over, the first tap resumes muted
  audio, and the wings flap at 10 frames a second.
- [#1](https://github.com/bradreimer/floppy-schnauzer/issues/1) The code moved to `apps/web`,
  `apps/server`, and `docker`. `apps/web/src/webgpu/` was split into `engine/`, `game/`,
  `scene/`, and `platform/`. The docs folder, the ADRs, the specs, the issue templates, and the
  organization tests in `tests/organization/` were added.
- [#2](https://github.com/bradreimer/floppy-schnauzer/issues/2) `./scripts/check.sh` runs the
  organization tests, the server checks, and the web checks, and CI runs it. The first tests
  cover the game physics (12 Vitest tests) and `/api/health` (1 xUnit test).
- [#3](https://github.com/bradreimer/floppy-schnauzer/issues/3) The
  [gameplay spec](specs/gameplay.md) records the current rules and tuning.
- [#4](https://github.com/bradreimer/floppy-schnauzer/issues/4) The
  [art and audio assets spec](specs/art-and-audio-assets.md) lists every asset, and a test keeps
  it in sync with `apps/web/src/assets/`.

## In progress

None.

## Next

These need the maintainer:

- Run the [play-test checklist](knowledge/play-test-checklist.md) on a desktop browser and an
  iPhone, record the result here, and close [#24](https://github.com/bradreimer/floppy-schnauzer/issues/24).
- Record the prompts for `logo.png` and the sounds: [#25](https://github.com/bradreimer/floppy-schnauzer/issues/25).
