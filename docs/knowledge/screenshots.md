# Screenshots

This document describes how the screenshots in the README were taken, so they can be taken again
when the game changes. It was written for
[#48](https://github.com/bradreimer/floppy-schnauzer/issues/48) on 2026-11-29, from a run in a
Linux cloud container with the Playwright Chromium build.

## The screenshots

| Ready | Playing | Game over |
| --- | --- | --- |
| ![The start screen](images/screenshot-ready.webp) | ![The schnauzer between two pipes](images/screenshot-playing.webp) | ![The game-over panel](images/screenshot-game-over.webp) |

Each is 800 × 1400 px: the 400 × 700 virtual resolution at a device scale factor of 2. They're
WebP at quality 88, about 100 to 130 KB each. The PNGs straight from the browser were about 1.3 MB
each.

## Why plain headless Chromium shows a black game

In headless Chromium, `navigator.gpu.requestAdapter()` returns an adapter and the game starts, but
the WebGPU canvas is black in a screenshot. Only the 2D UI canvas shows. Flags alone didn't fix
it: `--enable-unsafe-webgpu`, `--enable-unsafe-swiftshader`, and
`--use-webgpu-adapter=swiftshader` all gave black frames in headless mode.

What works is a headed browser on a virtual display, with WebGPU on SwiftShader's Vulkan:

```bash
xvfb-run -a -s "-screen 0 1280x1024x24" node capture.cjs
```

with these launch options:

```js
chromium.launch({
  headless: false,
  args: [
    "--enable-unsafe-webgpu",
    "--enable-features=Vulkan",
    "--use-vulkan=swiftshader",
    "--use-webgpu-adapter=swiftshader",
    "--enable-unsafe-swiftshader"
  ]
});
```

SwiftShader drew 61 frames per second at 400 × 700, so the game ran at full speed.

## Playing well enough for a screenshot

The capture script makes each round the same and flies the schnauzer on a timer:

1. Before the page loads, it replaces `Math.random` with `() => 0.6`, so every pipe's gap is at the
   same height: the top pipe ends at y = 188 and the bottom pipe starts at y = 458.
2. It presses Space every 475 ms, timed with `requestAnimationFrame` in the page. A flap sets the
   speed to −450 px/s and gravity is 1800 px/s², so a flap every 0.5 s holds the height. A
   little faster climbs slowly, toward the gap. `setInterval` drifted and the schnauzer sank into
   the bottom pipe.
3. It takes the screenshots: ready 2.5 s after load, playing 17 s after the first press (score 6),
   and game over 3 s after the presses stop (score 11, with "NEW BEST!").

```js
await page.addInitScript(() => { Math.random = () => 0.6; });
await page.evaluate(() => {
  const flap = () => window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space" }));
  let last = performance.now();
  window.flying = true;
  flap();
  const loop = t => {
    if (!window.flying) return;
    if (t - last >= 475) { last = t; flap(); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
});
```

Run it against `npm run dev` in `apps/web`, then convert each PNG to WebP, for example with Pillow:
`Image.open(src).convert("RGB").save(dst, "WEBP", quality=88, method=6)`.

## What isn't known yet

- Whether this works on macOS or Windows. It was only run on Linux.
- Whether the frames match a real GPU pixel for pixel. They looked right by eye.
