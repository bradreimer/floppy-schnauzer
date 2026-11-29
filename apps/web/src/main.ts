import { Game } from "./app";
import { initWebGPU } from "./engine/renderer";
import { frameTime } from "./game/frame";
import { layOutCanvases } from "./platform/layout";
import { NameEntry } from "./platform/name-entry";
import { startupMessage } from "./platform/startup";
import { GameUI } from "./platform/ui";

async function start() {
  const canvas = document.getElementById("game") as HTMLCanvasElement | null;
  const uiCanvas = document.getElementById("ui") as HTMLCanvasElement | null;
  const overlay = document.getElementById("overlay") as HTMLDivElement | null;
  const form = document.getElementById("name-entry") as HTMLFormElement | null;
  const input = document.getElementById("player-name") as HTMLInputElement | null;
  const skip = document.getElementById("skip-name") as HTMLButtonElement | null;

  if (!canvas || !uiCanvas || !overlay || !form || !input || !skip) {
    console.error("Missing canvas, UI canvas, overlay, or name field element");
    return;
  }

  // Both canvases render at the virtual resolution and share one rectangle on the page.
  layOutCanvases([canvas, uiCanvas]);
  window.addEventListener("resize", () => layOutCanvases([canvas, uiCanvas]));

  try {
    // Initialize WebGPU
    const { device, context, format } = await initWebGPU(canvas);

    // Create the game instance
    const game = new Game(device, context, format, canvas, new NameEntry({ form, input, skip }));

    // Initialize game assets
    await game.init();

    // The 2D UI canvas: the start screen, the score, and the game-over panel.
    const uiContext = uiCanvas.getContext("2d");
    if (!uiContext) throw new Error("2D canvas not supported");
    const ui = new GameUI(uiContext);
    await ui.loadLogo();

    // Main loop. frameTime caps the step, so a hidden tab doesn't jump the game ahead.
    let lastTime = performance.now();

    function frame(time: number) {
      const dt = frameTime(time, lastTime);
      lastTime = time;

      // Update game state and render
      game.update(dt);
      game.render();

      ui.draw(game.screen());

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  } catch (err) {
    console.error(err);
    overlay.textContent = startupMessage(err);
  }
}

void start();
