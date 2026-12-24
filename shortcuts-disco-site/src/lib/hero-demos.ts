import type { AppShortcuts } from "@/lib/model/internal/internal-models";
import { Modifiers } from "@/lib/model/internal/modifiers";
import { serializeKeymap } from "@/lib/model/keymap-utils";

export interface HeroDemo {
  appName: string;
  icon?: string;
  href: string;
  title: string;
  /** Ids of the keys to press on the home page keyboard. */
  keys: string[];
}

/**
 * Shortcuts played on the home page keyboard. They use left-hand keys, because
 * phones show only that side of the keyboard. The keys come from the catalog.
 */
const DEMO_SHORTCUTS: [slug: string, title: string][] = [
  ["google-chrome", "Reopen Closed Tab"],
  ["figma", "Frame selection"],
  ["visual-studio-code", "Toggle Sidebar visibility"],
  ["slack", "Open All Threads view"],
  ["adobe-photoshop", "Free Transform"],
  ["spotify", "Shuffle"],
];

const MODIFIER_KEYS: Partial<Record<Modifiers, string>> = {
  [Modifiers.command]: "cmd",
  [Modifiers.control]: "ctrl",
  [Modifiers.option]: "opt",
  [Modifiers.shift]: "shift",
};

/** Finds the demo shortcuts in the catalog; one that no longer exists is left out. */
export function getHeroDemos(apps: AppShortcuts[]): HeroDemo[] {
  return DEMO_SHORTCUTS.flatMap(([slug, title]) => {
    const app = apps.find((candidate) => candidate.slug === slug);
    const keymap = app?.keymaps.find((k) => k.platforms?.includes("macos"));
    const shortcut = keymap?.sections
      .flatMap((section) => section.hotkeys)
      .find((h) => h.title === title && h.sequence.length === 1);
    if (!app || !keymap || !shortcut) return [];
    const [{ base, modifiers }] = shortcut.sequence;
    return [
      {
        appName: app.name,
        icon: app.icon,
        href: `/apps/${app.slug}/${serializeKeymap(keymap)}`,
        title,
        keys: [
          ...modifiers.flatMap((modifier) => MODIFIER_KEYS[modifier] ?? []),
          base.toLowerCase(),
        ],
      },
    ];
  });
}
