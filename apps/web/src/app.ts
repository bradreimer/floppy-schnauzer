import { createSpritePipeline, type SpritePipeline } from "./engine/sprites";
import { loadTextures, type TextureName } from "./engine/textures";
import { qualifies } from "./game/leaderboard";
import { advance, createRound, pressFlap, type Round, type RoundEvent } from "./game/round";
import { AudioSystem } from "./platform/audio";
import { browserStorage, loadBestScore, saveBestScore } from "./platform/best-score";
import { setupInput } from "./platform/input";
import type { NameEntry } from "./platform/name-entry";
import { loadPlayerName, savePlayerName } from "./platform/player-name";
import { fetchTopScores, submitScore } from "./platform/scores-api";
import { describeScreen, type Scores, type Screen } from "./platform/screens";
import { buildFrameSprites } from "./scene/parallax";

/**
 * Wires the pure round rules to the browser: input calls pressFlap, each frame calls advance, and
 * the events they return become sounds, a saved best score, and a named score sent to the server.
 * See ADR-004 and docs/specs/leaderboard.md.
 */
export class Game {
  private round: Round = createRound(loadBestScore(browserStorage()));
  private scores: Scores = "loading";
  private pipeline!: SpritePipeline;
  private textures!: Record<TextureName, GPUTexture>;
  private audio!: AudioSystem;

  constructor(
    private readonly device: GPUDevice,
    private readonly context: GPUCanvasContext,
    private readonly format: GPUTextureFormat,
    private readonly canvas: HTMLCanvasElement,
    private readonly nameEntry: NameEntry
  ) {}

  async init(): Promise<void> {
    this.pipeline = createSpritePipeline(this.device, this.format);
    this.textures = await loadTextures(this.device);
    this.audio = new AudioSystem();
    void this.refreshScores();

    setupInput(this.canvas, () => {
      // While the name field is open, a press doesn't restart the round.
      if (this.nameEntry.isOpen) return;
      const step = pressFlap(this.round);
      this.round = step.round;
      this.apply(step.events);
    });
  }

  update(dt: number): void {
    const step = advance(this.round, dt);
    this.round = step.round;
    this.apply(step.events);
  }

  /** What the UI canvas should show this frame. */
  screen(): Screen {
    return describeScreen(this.round, this.scores, this.nameEntry.isOpen);
  }

  render(): void {
    const sprites = buildFrameSprites(this.round.game);
    this.pipeline.renderFrame(this.context, sprites, this.textures);
  }

  private apply(events: RoundEvent[]): void {
    for (const event of events) {
      if (event === "saveBest") saveBestScore(browserStorage(), this.round.game.bestScore);
      else this.audio.play(event);
      if (event === "hit") void this.offerName(this.round.game.score);
    }
  }

  private async refreshScores(): Promise<void> {
    this.scores = (await fetchTopScores()) ?? "unavailable";
  }

  /** After a round, asks for a name when the score makes a list, then saves it on the server. */
  private async offerName(score: number): Promise<void> {
    await this.refreshScores();
    if (this.scores === "loading" || this.scores === "unavailable") return;
    if (!qualifies(score, this.scores)) return;

    const name = await this.nameEntry.open(loadPlayerName(browserStorage()));
    if (name === null) return;
    savePlayerName(browserStorage(), name);
    this.scores = (await submitScore(name, score)) ?? "unavailable";
  }
}
