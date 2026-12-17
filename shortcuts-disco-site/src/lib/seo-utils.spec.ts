import { describe, expect, it } from "@jest/globals";
import { AppShortcuts, Keymap } from "@/lib/model/internal/internal-models";
import { Modifiers } from "@/lib/model/internal/modifiers";
import {
  formatPlatformsForSearch,
  formatShortcutForSnippet,
  generateKeymapDescription,
  keymapPageTitle,
} from "@/lib/seo-utils";

const keymap = (title: string, platforms: Keymap["platforms"]): Keymap => ({
  title,
  platforms,
  sections: [
    {
      title: "Tabs",
      hotkeys: [
        {
          title: "New tab",
          sequence: [
            { base: "t", modifiers: [Modifiers.control, Modifiers.shift] },
          ],
        },
      ],
    },
    {
      title: "Windows",
      hotkeys: [
        {
          title: "Close window",
          sequence: [{ base: "w", modifiers: [Modifiers.command] }],
        },
      ],
    },
  ],
});

const app = (keymaps: Keymap[]): AppShortcuts => ({
  name: "Kitty",
  slug: "kitty",
  keymaps,
});

describe("keymapPageTitle", () => {
  it("names the platform so each keymap of an app gets its own title", () => {
    const mac = keymap("Default", ["macos"]);
    const win = keymap("Default (Windows)", ["windows"]);
    const titles = [mac, win].map((k) => keymapPageTitle(app([mac, win]), k));
    expect(titles).toEqual([
      "Kitty Keyboard Shortcuts for Mac",
      "Kitty Keyboard Shortcuts for Windows",
    ]);
  });

  it("lists every platform of a shared keymap", () => {
    const k = keymap("Default", ["linux", "macos"]);
    expect(keymapPageTitle(app([k]), k)).toBe(
      "Kitty Keyboard Shortcuts (Mac & Linux)",
    );
  });

  it("names modes instead of platforms", () => {
    const k = keymap("Copy mode", ["macos", "linux", "windows"]);
    expect(keymapPageTitle(app([k]), k)).toBe(
      "Kitty Keyboard Shortcuts: Copy mode",
    );
  });
});

describe("formatPlatformsForSearch", () => {
  it("uses the words people search for", () => {
    expect(formatPlatformsForSearch(["macos", "windows", "linux"])).toBe(
      "Mac, Windows & Linux",
    );
    expect(formatPlatformsForSearch(undefined)).toBe("");
  });
});

describe("formatShortcutForSnippet", () => {
  it("uses glyphs on macOS and names elsewhere", () => {
    const shortcut = keymap("Default", ["macos"]).sections[0].hotkeys[0];
    expect(formatShortcutForSnippet(shortcut, ["macos"])).toBe("⌃⇧T");
    expect(formatShortcutForSnippet(shortcut, ["windows"])).toBe(
      "Ctrl+Shift+T",
    );
  });
});

describe("generateKeymapDescription", () => {
  it("quotes real shortcuts and stays within snippet length", () => {
    const k = keymap("Default", ["macos"]);
    const description = generateKeymapDescription(app([k]), k);
    expect(description).toContain("Kitty hotkeys for Mac: New tab ⌃⇧T");
    expect(description).toContain("Close window ⌘W");
    expect(description.length).toBeLessThanOrEqual(160);
  });
});
