import { cleanName } from "../game/leaderboard";

/** The parts of the form elements NameEntry uses, so a test can pass fakes. */
export interface NameEntryElements {
  form: EventTarget & { hidden: boolean };
  input: EventTarget & { value: string; focus(): void; select(): void };
  skip: EventTarget;
}

/**
 * The name field shown after a round that made a top list. It's a real form, so a phone opens its
 * keyboard. The 2D canvas can't take text. See docs/specs/leaderboard.md.
 */
export class NameEntry {
  private resolve: ((name: string | null) => void) | null = null;

  constructor(private readonly elements: NameEntryElements) {
    elements.form.addEventListener("submit", event => {
      event.preventDefault();
      const name = cleanName(elements.input.value);
      if (name !== null) this.close(name);
    });
    elements.skip.addEventListener("click", () => this.close(null));
    elements.input.addEventListener("keydown", event => {
      if ((event as KeyboardEvent).key === "Escape") this.close(null);
    });
  }

  get isOpen(): boolean {
    return this.resolve !== null;
  }

  /** Shows the field, filled with the last name. Resolves with the clean name, or null on Skip. */
  open(lastName: string): Promise<string | null> {
    this.close(null);
    const { form, input } = this.elements;
    input.value = lastName;
    form.hidden = false;
    input.focus();
    input.select();
    return new Promise(resolve => (this.resolve = resolve));
  }

  private close(name: string | null): void {
    const resolve = this.resolve;
    if (!resolve) return;
    this.resolve = null;
    this.elements.form.hidden = true;
    resolve(name);
  }
}
