import { describe, it, expect } from "@jest/globals";
import { readdirSync, readFileSync } from "fs";
import { join } from "path";
import { serializeKeymap } from "@/lib/model/keymap-utils";
import {
  findLegacyAppRedirect,
  findLegacyKeymapRedirect,
  legacyAppParams,
  legacyKeymapParams,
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
const livePaths = new Set(
  apps.flatMap((app) =>
    app.keymaps.map((keymap) => `/apps/${app.slug}/${serializeKeymap(keymap)}`),
  ),
);

describe("legacy redirects", () => {
  it("send retired app slugs to an existing keymap page", () => {
    for (const { slug } of legacyAppParams()) {
      expect(liveSlugs.has(slug)).toBe(false);
      expect(livePaths.has(findLegacyAppRedirect(slug) ?? "")).toBe(true);
    }
  });

  it("send retired keymaps to an existing keymap page", () => {
    for (const { slug, keymap } of legacyKeymapParams()) {
      expect(livePaths.has(`/apps/${slug}/${keymap}`)).toBe(false);
      expect(livePaths.has(findLegacyKeymapRedirect(slug, keymap) ?? "")).toBe(
        true,
      );
    }
  });

  it("ignores unknown paths", () => {
    expect(findLegacyAppRedirect("constructor")).toBeUndefined();
    expect(findLegacyKeymapRedirect("zoom", "macos")).toBeUndefined();
  });
});
