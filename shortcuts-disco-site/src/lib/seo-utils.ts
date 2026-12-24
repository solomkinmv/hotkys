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
import type { AppCategory } from "@/lib/app-categories";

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

/** Short keymap label for tabs: "Mac", "Windows", or the mode's own title. */
export function keymapLabel(keymap: Keymap): string {
  if (keymap.customKeymapId || !PLATFORM_ONLY_KEYMAP_TITLE.test(keymap.title))
    return keymap.title;
  return formatPlatformsForSearch(keymap.platforms) || keymap.title;
}

/** One sentence about a cheat sheet's contents, unique to each keymap page. */
export function keymapSummary(app: AppShortcuts, keymap: Keymap): string {
  const count = countShortcuts(keymap);
  const platforms = formatPlatformsForSearch(keymap.platforms);
  const titles = keymap.sections.map((section) => section.title);
  const mode = PLATFORM_ONLY_KEYMAP_TITLE.test(keymap.title)
    ? ""
    : ` in ${keymap.title}`;
  const lead = `This cheat sheet lists ${count} ${app.name} ${count === 1 ? "shortcut" : "shortcuts"}${mode}${platforms ? ` for ${platforms}` : ""}`;
  if (titles.length < 2) return `${lead}.`;
  const shown = titles.slice(0, 3);
  return titles.length > 3
    ? `${lead}, covering ${shown.join(", ")}, and ${titles.length - 3} more ${titles.length === 4 ? "section" : "sections"}.`
    : `${lead}, covering ${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}.`;
}

export function countShortcuts(keymap: Keymap): number {
  return keymap.sections.reduce((sum, s) => sum + s.hotkeys.length, 0);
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
  const totalShortcuts = countShortcuts(keymap);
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

export interface Breadcrumb {
  name: string;
  path: string;
}

/** Home, then the app's category when it has one, then the app. */
export function createAppBreadcrumbs(
  app: Pick<AppShortcuts, "name">,
  path: string,
  category?: AppCategory,
): Breadcrumb[] {
  return [
    { name: "Home", path: "/" },
    ...(category
      ? [{ name: category.name, path: `/categories/${category.slug}` }]
      : []),
    { name: app.name, path },
  ];
}

function createBreadcrumbList(breadcrumbs: Breadcrumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${SITE_URL}${path === "/" ? "" : path}`,
    })),
  };
}

export function createHomeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": ORGANIZATION_ID },
      },
      createOrganization(),
    ],
  };
}

function createOrganization() {
  return {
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
  {
    category,
    lastModified,
  }: { category?: AppCategory; lastModified?: Date } = {},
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
        ...(lastModified && { dateModified: lastModified.toISOString() }),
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
      createBreadcrumbList(createAppBreadcrumbs(app, path, category)),
    ],
  };
}

function createAppCollection(name: string, path: string, apps: AppShortcuts[]) {
  return {
    "@type": "CollectionPage",
    name,
    url: `${SITE_URL}${path}`,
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

export function createAllAppsJsonLd(apps: AppShortcuts[]) {
  return {
    "@context": "https://schema.org",
    ...createAppCollection("All apps", "/all-apps", apps),
  };
}

export function createCategoryJsonLd(
  category: AppCategory,
  apps: AppShortcuts[],
) {
  const path = `/categories/${category.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      createAppCollection(category.heading, path, apps),
      createBreadcrumbList([
        { name: "Home", path: "/" },
        { name: category.name, path },
      ]),
    ],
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
