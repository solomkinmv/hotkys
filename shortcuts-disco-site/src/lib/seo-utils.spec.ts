import { describe, expect, it } from "@jest/globals";
import { AppShortcuts, Keymap } from "@/lib/model/internal/internal-models";
import { Modifiers } from "@/lib/model/internal/modifiers";
import {
  createHomeJsonLd,
  createKeymapJsonLd,
  formatPlatformsForSearch,
  formatShortcutForSnippet,
  generateKeymapDescription,
  keymapLabel,
  keymapPageTitle,
  keymapSummary,
} from "@/lib/seo-utils";
import { APP_CATEGORIES } from "@/lib/app-categories";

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

describe("keymapLabel", () => {
  it("shows the platform, the mode, or a private keymap's own title", () => {
    expect(keymapLabel(keymap("Default", ["macos"]))).toBe("Mac");
    expect(keymapLabel(keymap("Copy mode", ["macos"]))).toBe("Copy mode");
    expect(
      keymapLabel({ ...keymap("Windows", ["windows"]), customKeymapId: "id" }),
    ).toBe("Windows");
  });
});

describe("keymapSummary", () => {
  it("describes what the cheat sheet covers", () => {
    const k = keymap("Default", ["macos"]);
    expect(keymapSummary(app([k]), k)).toBe(
      "This cheat sheet lists 2 Kitty shortcuts for Mac, covering Tabs and Windows.",
    );
    const long = {
      ...k,
      sections: ["A", "B", "C", "D"].map((title) => ({
        ...k.sections[0],
        title,
      })),
    };
    expect(keymapSummary(app([long]), long)).toBe(
      "This cheat sheet lists 4 Kitty shortcuts for Mac, covering A, B, C, and 1 more section.",
    );
  });
});

describe("structured data", () => {
  it("adds breadcrumbs and the last change to a cheat sheet", () => {
    const k = keymap("Default", ["macos"]);
    const [article, , breadcrumbs] = createKeymapJsonLd(
      app([k]),
      k,
      "/apps/kitty/default",
      {
        category: APP_CATEGORIES[0],
        lastModified: new Date("2026-01-02T00:00:00Z"),
      },
    )["@graph"];
    expect(article).toMatchObject({ dateModified: "2026-01-02T00:00:00.000Z" });
    expect(breadcrumbs).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { position: 1, name: "Home", item: "https://hotkys.com" },
        { position: 2, item: "https://hotkys.com/categories/design" },
        {
          position: 3,
          name: "Kitty",
          item: "https://hotkys.com/apps/kitty/default",
        },
      ],
    });
  });

  it("names the site and its publisher on the home page", () => {
    expect(createHomeJsonLd()["@graph"].map((node) => node["@type"])).toEqual([
      "WebSite",
      "Organization",
    ]);
  });
});
