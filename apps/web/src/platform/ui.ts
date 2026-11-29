import logoUrl from "../assets/logo.png";
import { VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from "../game/config";
import type { ScoreBoard, Screen } from "./screens";

/** The parts of the 2D context the UI draws with, so a test can pass a recording fake. */
export type UiContext = Pick<
  CanvasRenderingContext2D,
  | "clearRect"
  | "save"
  | "restore"
  | "beginPath"
  | "roundRect"
  | "clip"
  | "fill"
  | "stroke"
  | "drawImage"
  | "fillText"
  | "strokeText"
  | "createLinearGradient"
  | "font"
  | "fillStyle"
  | "strokeStyle"
  | "lineWidth"
  | "lineJoin"
  | "textAlign"
  | "textBaseline"
  | "shadowColor"
  | "shadowBlur"
>;

const CENTER_X = VIRTUAL_WIDTH / 2;
const FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif";

// The part of logo.png that holds the art, plus a 24 px margin. The art is at x 52 to 571 and
// y 177 to 239 of the 624 × 416 image; the rest is the plain dark background. ui.test.ts checks it.
export const LOGO_CROP = { x: 28, y: 153, w: 568, h: 111 } as const;

// Layout, in virtual pixels. See docs/specs/screens.md.
const LOGO_W = 360;
const LOGO = { w: LOGO_W, h: (LOGO_W * LOGO_CROP.h) / LOGO_CROP.w, y: 165, radius: 14 };
const PANEL = { w: 320, h: 210, y: 190, radius: 24 };
const PANEL_X = (VIRTUAL_WIDTH - PANEL.w) / 2;
// The top lists: three columns, 130 px apart, starting at this y on each screen.
const BOARD = { readyY: 270, overY: 485, columnX: [70, 200, 330], rowGap: 36, nameWidth: 124 };

/** Draws the start screen, the score, and the game-over panel on the 2D UI canvas. */
export class GameUI {
  private logo: CanvasImageSource | null = null;

  constructor(private readonly ctx: UiContext) {}

  /** Loads logo.png. Until it loads, or if it fails, the ready screen shows only its text. */
  async loadLogo(): Promise<void> {
    try {
      const img = new Image();
      img.src = logoUrl;
      await img.decode();
      this.logo = img;
    } catch {
      console.error(`GameUI: failed to load the logo from ${logoUrl}`);
    }
  }

  draw(screen: Screen): void {
    this.ctx.clearRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
    if (screen.kind === "ready") {
      this.drawReady(screen.best);
      this.drawBoard(screen.board, BOARD.readyY);
    } else if (screen.kind === "playing") this.text(String(screen.score), 80, 48, "white");
    else {
      this.drawGameOver(screen.score, screen.best, screen.newBest, screen.canRestart);
      // While the name field is open, it sits where the lists go.
      if (!screen.entering) this.drawBoard(screen.board, BOARD.overY);
    }
  }

  private drawReady(best: number): void {
    const { ctx } = this;
    if (this.logo) {
      const x = (VIRTUAL_WIDTH - LOGO.w) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, LOGO.y, LOGO.w, LOGO.h, LOGO.radius);
      ctx.clip();
      ctx.drawImage(
        this.logo,
        LOGO_CROP.x,
        LOGO_CROP.y,
        LOGO_CROP.w,
        LOGO_CROP.h,
        x,
        LOGO.y,
        LOGO.w,
        LOGO.h
      );
      ctx.restore();
    }
    this.text("Tap or press Space to start", 480, 22, "white");
    if (best > 0) this.text(`Best: ${best}`, 515, 20, "white");
  }

  private drawGameOver(score: number, best: number, newBest: boolean, canRestart: boolean): void {
    const { ctx } = this;

    // The panel: a rounded card with a blue-to-purple gradient and a light blue border.
    ctx.save();
    const gradient = ctx.createLinearGradient(PANEL_X, PANEL.y, PANEL_X + PANEL.w, PANEL.y);
    gradient.addColorStop(0, "#232a66");
    gradient.addColorStop(1, "#4a2f8a");
    ctx.beginPath();
    ctx.roundRect(PANEL_X, PANEL.y, PANEL.w, PANEL.h, PANEL.radius);
    ctx.fillStyle = gradient;
    ctx.shadowColor = "rgba(120, 170, 255, 0.6)";
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#9cc4ff";
    ctx.stroke();
    ctx.restore();

    this.text("SCORE", PANEL.y + 34, 18, "#cfd8ff", false);
    this.text(String(score), PANEL.y + 92, 64, "#8ff6ff", false, "rgba(143, 246, 255, 0.8)");
    this.text(`BEST: ${best}`, PANEL.y + 150, 20, "#b8c2e8", false);
    if (newBest) this.text("NEW BEST!", PANEL.y + 184, 20, "#ffd34d", false);

    if (canRestart)
      this.text("Tap or press Space to play again", PANEL.y + PANEL.h + 45, 22, "white");
  }

  /** Draws the three top lists, or "Scores unavailable" when the server can't be reached. */
  private drawBoard(board: ScoreBoard, y: number): void {
    if (board.kind === "loading") return;
    if (board.kind === "unavailable") {
      this.text("Scores unavailable", y + 20, 14, "#dfe6ff");
      return;
    }
    board.columns.forEach((column, i) => {
      const x = BOARD.columnX[i] ?? CENTER_X;
      this.textAt(column.title, x, y, 13, "#ffd34d");
      if (column.rows.length === 0) this.textAt("No scores yet", x, y + 24, 11, "#dfe6ff");
      column.rows.forEach((row, r) => {
        const rowY = y + 24 + r * BOARD.rowGap;
        // A name is drawn as text, never as HTML, and squeezed to fit its column.
        this.textAt(row.line, x, rowY, 14, "white", BOARD.nameWidth);
        this.textAt(row.detail, x, rowY + 15, 11, "#dfe6ff", BOARD.nameWidth);
      });
    });
  }

  /** Draws bold text centered on x, with a dark outline, no wider than maxWidth. */
  private textAt(
    value: string,
    x: number,
    y: number,
    size: number,
    color: string,
    maxWidth?: number
  ): void {
    const { ctx } = this;
    ctx.save();
    ctx.font = `bold ${size}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.75)";
    ctx.strokeText(value, x, y, maxWidth);
    ctx.fillStyle = color;
    ctx.fillText(value, x, y, maxWidth);
    ctx.restore();
  }

  /** Draws centered bold text, with a dark outline for contrast over the game, and an optional glow. */
  private text(
    value: string,
    y: number,
    size: number,
    color: string,
    outline = true,
    glow?: string
  ): void {
    const { ctx } = this;
    ctx.save();
    ctx.font = `bold ${size}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (outline) {
      ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(3, size / 8);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.75)";
      ctx.strokeText(value, CENTER_X, y);
    }
    if (glow) {
      ctx.shadowColor = glow;
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = color;
    ctx.fillText(value, CENTER_X, y);
    ctx.restore();
  }
}
