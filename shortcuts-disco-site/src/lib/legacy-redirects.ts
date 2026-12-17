// Retired catalog URLs that still receive links or crawler visits.
const legacyAppRedirects = new Map<string, string>([
  ["vsCode", "/apps/visual-studio-code/default"],
]);

const legacyKeymapRedirects = new Map<string, Map<string, string>>([
  ["xcode", new Map([["default-windows", "/apps/xcode/default"]])],
  ["zoom", new Map([["ios", "/apps/zoom/macos"]])],
]);

export function legacyAppParams(): { slug: string }[] {
  return [...legacyAppRedirects.keys()].map((slug) => ({ slug }));
}

export function legacyKeymapParams(): { slug: string; keymap: string }[] {
  return [...legacyKeymapRedirects].flatMap(([slug, keymaps]) =>
    [...keymaps.keys()].map((keymap) => ({ slug, keymap })),
  );
}

export function findLegacyAppRedirect(slug: string): string | undefined {
  return legacyAppRedirects.get(slug);
}

export function findLegacyKeymapRedirect(
  slug: string,
  keymap: string,
): string | undefined {
  return legacyKeymapRedirects.get(slug)?.get(keymap);
}
