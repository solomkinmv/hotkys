/**
 * Old or mistyped URLs that other sites still link to, mapped to where they
 * should go. Each one is prerendered as a redirect page.
 */
export const LEGACY_APP_REDIRECTS: Readonly<Record<string, string>> = {
  // Removed from the catalog in Dec 2025.
  freshrss: "/all-apps",
  // Pre-slug URL from the old site.
  vsCode: "/apps/visual-studio-code/default",
};

/** Keyed by "<slug>/<keymap>". */
export const LEGACY_KEYMAP_REDIRECTS: Readonly<Record<string, string>> = {
  // The iOS keymap was removed.
  "zoom/ios": "/apps/zoom/macos",
  "xcode/default-windows": "/apps/xcode/default",
};

export function findLegacyAppRedirect(slug: string): string | undefined {
  return Object.hasOwn(LEGACY_APP_REDIRECTS, slug)
    ? LEGACY_APP_REDIRECTS[slug]
    : undefined;
}

export function findLegacyKeymapRedirect(
  slug: string,
  keymap: string,
): string | undefined {
  const key = `${slug}/${keymap}`;
  return Object.hasOwn(LEGACY_KEYMAP_REDIRECTS, key)
    ? LEGACY_KEYMAP_REDIRECTS[key]
    : undefined;
}
