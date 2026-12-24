import { MetadataRoute } from "next";
import { getAllShortcuts } from "@/lib/shortcuts";
import { serializeKeymap } from "@/lib/model/keymap-utils";
import { getAppLastModified } from "@/lib/content-dates";
import { groupAppsByCategory } from "@/lib/app-categories";

export const dynamic = "force-static";

const ChangeFrequency = {
  ALWAYS: "always",
  HOURLY: "hourly",
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
  YEARLY: "yearly",
  NEVER: "never",
} as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appPages: MetadataRoute.Sitemap = [];
  let catalogLastModified: Date | undefined;

  for (const app of getAllShortcuts().applications) {
    const lastModified = getAppLastModified(app.slug);
    if (
      lastModified &&
      (!catalogLastModified || lastModified > catalogLastModified)
    ) {
      catalogLastModified = lastModified;
    }
    for (const keymap of app.keymaps) {
      appPages.push({
        url: `https://hotkys.com/apps/${app.slug}/${serializeKeymap(keymap)}`,
        ...(lastModified && { lastModified }),
        changeFrequency: ChangeFrequency.MONTHLY,
        priority: 0.7,
      });
    }
  }

  const categoryPages: MetadataRoute.Sitemap = groupAppsByCategory(
    getAllShortcuts().applications,
  ).flatMap(({ category, apps }) => {
    if (!category) return [];
    const dates = apps.flatMap((app) => getAppLastModified(app.slug) ?? []);
    return [
      {
        url: `https://hotkys.com/categories/${category.slug}`,
        ...(dates.length > 0 && {
          lastModified: new Date(Math.max(...dates.map(Number))),
        }),
        changeFrequency: ChangeFrequency.WEEKLY,
        priority: 0.6,
      },
    ];
  });

  const catalogDate = catalogLastModified && {
    lastModified: catalogLastModified,
  };

  return [
    {
      url: "https://hotkys.com",
      ...catalogDate,
      changeFrequency: ChangeFrequency.WEEKLY,
      priority: 1,
    },
    {
      url: "https://hotkys.com/raycast-extension",
      changeFrequency: ChangeFrequency.MONTHLY,
      priority: 0.8,
    },
    {
      url: "https://hotkys.com/all-apps",
      ...catalogDate,
      changeFrequency: ChangeFrequency.WEEKLY,
      priority: 0.6,
    },
    {
      url: "https://hotkys.com/about",
      changeFrequency: ChangeFrequency.YEARLY,
      priority: 0.5,
    },
    ...categoryPages,
    ...appPages,
  ];
}
