import { describe, expect, it } from "vitest";

import { NameEntry } from "./name-entry";

function fakeForm() {
  const form = Object.assign(new EventTarget(), { hidden: true });
  const input = Object.assign(new EventTarget(), {
    value: "",
    focused: false,
    focus() {
      this.focused = true;
    },
    select() {}
  });
  const skip = new EventTarget();
  const entry = new NameEntry({ form, input, skip });
  const submit = () => form.dispatchEvent(new Event("submit", { cancelable: true }));
  return { form, input, skip, entry, submit };
}

describe("NameEntry", () => {
  it("opens with the last name, focused, and closes with the trimmed name", async () => {
    const { form, input, entry, submit } = fakeForm();
    const name = entry.open("Rex");
    expect(form.hidden).toBe(false);
    expect(input.value).toBe("Rex");
    expect(input.focused).toBe(true);
    expect(entry.isOpen).toBe(true);

    input.value = "  Fido ";
    submit();
    await expect(name).resolves.toBe("Fido");
    expect(form.hidden).toBe(true);
    expect(entry.isOpen).toBe(false);
  });

  it("stays open when the name is empty", () => {
    const { input, entry, submit } = fakeForm();
    void entry.open("");
    input.value = "   ";
    submit();
    expect(entry.isOpen).toBe(true);
  });

  it("closes with null on Skip or Escape", async () => {
    const { input, skip, entry } = fakeForm();
    const skipped = entry.open("Rex");
    skip.dispatchEvent(new Event("click"));
    await expect(skipped).resolves.toBeNull();

    const escaped = entry.open("Rex");
    input.dispatchEvent(Object.assign(new Event("keydown"), { key: "Escape" }));
    await expect(escaped).resolves.toBeNull();
  });
});
