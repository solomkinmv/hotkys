import { describe, expect, it } from "@jest/globals";
import {
  APP_CATEGORIES,
  appCategories,
  getAppCategory,
  getRelatedApps,
  groupAppsByCategory,
} from "./app-categories";

const apps = ["figma", "slack", "sketch", "unlisted", "framer"].map((slug) => ({
  slug,
}));

describe("app categories", () => {
  it("only uses categories that exist", () => {
    const known = new Set(APP_CATEGORIES.map(({ slug }) => slug));
    expect(
      Object.values(appCategories).filter((slug) => !known.has(slug)),
    ).toEqual([]);
  });

  it("groups apps in category order and keeps unlisted apps last", () => {
    expect(
      groupAppsByCategory(apps).map(({ category, apps }) => [
        category?.slug ?? null,
        apps.map(({ slug }) => slug),
      ]),
    ).toEqual([
      ["design", ["figma", "sketch", "framer"]],
      ["communication", ["slack"]],
      [null, ["unlisted"]],
    ]);
  });

  it("links to the next apps in the category, wrapping around", () => {
    const slugs = (slug: string, limit?: number) =>
      getRelatedApps(apps, slug, limit).map((app) => app.slug);
    expect(slugs("sketch")).toEqual(["framer", "figma"]);
    expect(slugs("sketch", 1)).toEqual(["framer"]);
    expect(slugs("slack")).toEqual([]);
    expect(slugs("unlisted")).toEqual([]);
    expect(getAppCategory("unlisted")).toBeUndefined();
  });
});
