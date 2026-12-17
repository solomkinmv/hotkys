import {
  AppShortcuts,
  Keymap,
  Platform,
  SectionShortcut,
} from "@/lib/model/internal/internal-models";
import {
  getKeymapDisplayPlatform,
  getModifierSymbols,
} from "@/lib/model/internal/modifiers";
import { Metadata } from "next";
import { serializeKeymap } from "@/lib/model/keymap-utils";

const SITE_URL = "https://hotkys.com";
const SITE_NAME = "Hotkys";
const MAX_DESCRIPTION_LENGTH = 160;
const MIN_DESCRIPTION_LENGTH = 110;
const DESCRIPTION_FILLER = " Free and searchable on Hotkys.";
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

const PLATFORM_SEARCH_NAMES: Record<Platform, string> = {
  macos: "Mac",
  windows: "Windows",
  linux: "Linux",
};

/** Keymap titles that only say which platform a keymap is for, not which mode. */
const PLATFORM_ONLY_KEYMAP_TITLE =
  /^(default|macos|windows|linux|windows and linux|default \(windows\))$/i;

const BASE_KEY_LABELS: Record<string, string> = {
  left: "←",
  right: "→",
  up: "↑",
  down: "↓",
  pageup: "PgUp",
  pagedown: "PgDn",
  space: "Space",
  backspace: "⌫",
  tab: "Tab",
  esc: "Esc",
  enter: "Enter",
};

/** "Mac", "Mac & Linux", "Mac, Windows & Linux": the words people put in searches. */
export function formatPlatformsForSearch(platforms?: Platform[]): string {
  const order: Platform[] = ["macos", "windows", "linux"];
  const names = order
    .filter((p) => platforms?.includes(p))
    .map((p) => PLATFORM_SEARCH_NAMES[p]);
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

/**
 * The part of a keymap page's title after the app name, such as
 * "Keyboard Shortcuts for Windows" or "Keyboard Shortcuts: Copy mode".
 * Every keymap of an app gets a different heading.
 */
export function keymapHeading(keymap: Keymap): string {
  if (!PLATFORM_ONLY_KEYMAP_TITLE.test(keymap.title)) {
    return `Keyboard Shortcuts: ${keymap.title}`;
  }
  const platforms = formatPlatformsForSearch(keymap.platforms);
  if (!platforms) return "Keyboard Shortcuts";
  return keymap.platforms?.length === 1
    ? `Keyboard Shortcuts for ${platforms}`
    : `Keyboard Shortcuts (${platforms})`;
}

export function keymapPageTitle(app: AppShortcuts, keymap: Keymap): string {
  return `${app.name} ${keymapHeading(keymap)}`;
}

/** Shortcut keys as text for a snippet: "⌘⇧T" on macOS, "Ctrl+Shift+T" elsewhere. */
export function formatShortcutForSnippet(
  shortcut: SectionShortcut,
  platforms?: Platform[],
): string {
  const symbols = getModifierSymbols(platforms);
  const isMac = getKeymapDisplayPlatform(platforms) === "macos";
  return shortcut.sequence
    .map((atomic) => {
      const base =
        BASE_KEY_LABELS[atomic.base] ??
        (atomic.base.length === 1 ? atomic.base.toUpperCase() : atomic.base);
      const parts = [...atomic.modifiers.map((m) => symbols.get(m) ?? m), base];
      return isMac ? parts.join("") : parts.join("+");
    })
    .join(" ");
}

export function generateKeymapDescription(
  app: AppShortcuts,
  keymap: Keymap,
): string {
  const totalShortcuts = keymap.sections.reduce(
    (sum, s) => sum + s.hotkeys.length,
    0,
  );
  const platforms = formatPlatformsForSearch(keymap.platforms);
  const modeLabel = PLATFORM_ONLY_KEYMAP_TITLE.test(keymap.title)
    ? ""
    : ` (${keymap.title})`;
  const lead = `${app.name}${modeLabel} hotkeys${platforms ? ` for ${platforms}` : ""}`;
  const categories = `${keymap.sections.length} ${keymap.sections.length === 1 ? "category" : "categories"}`;
  const tail = ` Cheat sheet of all ${totalShortcuts} shortcuts in ${categories}.`;

  // Name one shortcut from each of the first sections, as many as fit.
  const examples: string[] = [];
  for (const section of keymap.sections) {
    const shortcut = section.hotkeys.find((h) => h.sequence.length > 0);
    if (!shortcut) continue;
    const example = `${shortcut.title} ${formatShortcutForSnippet(shortcut, keymap.platforms)}`;
    const candidate = `${lead}: ${[...examples, example].join(", ")}.${tail}`;
    if (candidate.length > MAX_DESCRIPTION_LENGTH) break;
    examples.push(example);
    if (examples.length === 3) break;
  }

  let description =
    examples.length > 0
      ? `${lead}: ${examples.join(", ")}.${tail}`
      : `${lead}.${tail}`;
  if (description.length < MIN_DESCRIPTION_LENGTH) {
    description += DESCRIPTION_FILLER;
  }
  return description;
}

export function createCanonical(path: string): Metadata["alternates"] {
  return {
    canonical: `${SITE_URL}${path}`,
  };
}

export const DEFAULT_OG_IMAGE = "/opengraph-image.jpg";

export function createOpenGraph(
  path: string,
  title: string,
  description: string,
  images?: string,
): Metadata["openGraph"] {
  return {
    type: "website",
    url: `${SITE_URL}${path}`,
    siteName: SITE_NAME,
    title,
    description,
    ...(images && { images }),
  };
}

export function createOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/android-chrome-512x512.png`,
    sameAs: [
      "https://github.com/solomkinmv/hotkys",
      "https://www.raycast.com/solomkinmv/shortcuts-search",
    ],
  };
}

export function createKeymapJsonLd(
  app: AppShortcuts,
  keymap: Keymap,
  path: string,
) {
  const url = `${SITE_URL}${path}`;
  const headline = keymapPageTitle(app, keymap);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline,
        description: generateKeymapDescription(app, keymap),
        url,
        mainEntityOfPage: url,
        image: `${url}/opengraph-image`,
        author: { "@id": ORGANIZATION_ID },
        publisher: {
          "@type": "Organization",
          "@id": ORGANIZATION_ID,
          name: SITE_NAME,
          url: SITE_URL,
        },
      },
      {
        "@type": "ItemList",
        name: `${headline} (${keymap.title})`,
        numberOfItems: keymap.sections.length,
        itemListElement: keymap.sections.map((section, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: section.title,
          url: `${url}#${encodeURIComponent(section.title)}`,
        })),
      },
    ],
  };
}

export function createAllAppsJsonLd(apps: AppShortcuts[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "All apps",
    url: `${SITE_URL}/all-apps`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: apps.length,
      itemListElement: apps.map((app, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${app.name} Keyboard Shortcuts`,
        url: `${SITE_URL}/apps/${app.slug}/${serializeKeymap(app.keymaps[0])}`,
      })),
    },
  };
}

export function createRaycastExtensionJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Hotkys for Raycast",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "macOS",
    url: `${SITE_URL}/raycast-extension`,
    downloadUrl: "https://www.raycast.com/solomkinmv/shortcuts-search",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": ORGANIZATION_ID },
  };
}
