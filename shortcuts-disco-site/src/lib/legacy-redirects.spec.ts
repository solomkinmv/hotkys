import { describe, it, expect } from "@jest/globals";
import { readdirSync, readFileSync } from "fs";
import { join } from "path";
import { serializeKeymap } from "@/lib/model/keymap-utils";
import {
  findLegacyAppRedirect,
  findLegacyKeymapRedirect,
  LEGACY_APP_REDIRECTS,
  LEGACY_KEYMAP_REDIRECTS,
} from "./legacy-redirects";

const dataDir = join(__dirname, "../../shortcuts-data");
const apps = readdirSync(dataDir)
  .filter((file) => file.endsWith(".json"))
  .map(
    (file) =>
      JSON.parse(readFileSync(join(dataDir, file), "utf8")) as {
        slug: string;
        keymaps: { title: string }[];
      },
  );
const liveSlugs = new Set(apps.map((app) => app.slug));
const livePaths = new Set([
  "/all-apps",
  ...apps.flatMap((app) =>
    app.keymaps.map((keymap) => `/apps/${app.slug}/${serializeKeymap(keymap)}`),
  ),
]);

describe("legacy redirects", () => {
  it("send retired app slugs to an existing page", () => {
    for (const [slug, target] of Object.entries(LEGACY_APP_REDIRECTS)) {
      expect(liveSlugs.has(slug)).toBe(false);
      expect(livePaths.has(target)).toBe(true);
    }
  });

  it("send retired keymaps to an existing page", () => {
    for (const [path, target] of Object.entries(LEGACY_KEYMAP_REDIRECTS)) {
      expect(livePaths.has(`/apps/${path}`)).toBe(false);
      expect(livePaths.has(target)).toBe(true);
    }
  });

  it("ignores unknown paths and inherited object keys", () => {
    expect(findLegacyAppRedirect("constructor")).toBeUndefined();
    expect(findLegacyKeymapRedirect("zoom", "macos")).toBeUndefined();
  });
});
