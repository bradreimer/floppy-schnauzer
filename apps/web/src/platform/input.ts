const FORM_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT", "BUTTON"]);

/**
 * Returns true for a key press that should flap: Space, not held down, and not typed into a form
 * field such as the name field, where Space is a character or presses a button.
 */
export function isFlapKey(
  event: Pick<KeyboardEvent, "code" | "repeat"> & { target?: EventTarget | null }
): boolean {
  if (event.code !== "Space" || event.repeat) return false;
  const tag = (event.target as { tagName?: unknown } | null | undefined)?.tagName;
  return !(typeof tag === "string" && FORM_TAGS.has(tag));
}

/**
 * Calls onJump for a pointer press on the canvas, and for a Space key press anywhere in the window.
 * A tap and Space do exactly the same thing: start, flap, or restart.
 */
export function setupInput(
  canvas: EventTarget,
  onJump: () => void,
  keyTarget: EventTarget = window
): void {
  canvas.addEventListener("pointerdown", e => {
    e.preventDefault();
    onJump();
  });

  keyTarget.addEventListener("keydown", e => {
    if (!isFlapKey(e as KeyboardEvent)) return;
    // Space would otherwise scroll the page.
    e.preventDefault();
    onJump();
  });
}
