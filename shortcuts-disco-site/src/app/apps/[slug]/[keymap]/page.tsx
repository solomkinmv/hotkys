import { getAllShortcuts, getAppShortcutsBySlug } from "@/lib/shortcuts";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { keymapMatchesTitle, serializeKeymap } from "@/lib/model/keymap-utils";
import { AppDetails } from "@/app/apps/[slug]/[keymap]/app-details";
import { AppShortcuts, Keymap } from "@/lib/model/internal/internal-models";
import Link from "next/link";
import {
  generateKeymapDescription,
  createCanonical,
  createOpenGraph,
  createKeymapJsonLd,
  countShortcuts,
  createAppBreadcrumbs,
  keymapPageTitle,
  keymapSummary,
} from "@/lib/seo-utils";
import { JsonLd } from "@/components/seo/json-ld";
import { FavoriteButton } from "@/components/favorites/favorite-button";
import { AppIcon } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PrintButton } from "@/components/shortcuts/print-button";
import { getAppCategory, getRelatedApps } from "@/lib/app-categories";
import { getAppLastModified } from "@/lib/content-dates";
import { appDescriptions } from "@/lib/app-descriptions";
import {
  findLegacyKeymapRedirect,
  LEGACY_KEYMAP_REDIRECTS,
} from "@/lib/legacy-redirects";
import { RedirectPage } from "@/components/seo/redirect-page";

interface Props {
  params: Promise<{ slug: string; keymap: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const legacyTarget = findLegacyKeymapRedirect(
    resolvedParams.slug,
    resolvedParams.keymap,
  );
  if (legacyTarget) {
    return { title: "Redirecting", alternates: createCanonical(legacyTarget) };
  }
  const app = getAppShortcutsBySlug(resolvedParams.slug);
  const appName = app?.name ?? "App";
  const keymap = app?.keymaps.find((km) =>
    keymapMatchesTitle(km, resolvedParams.keymap),
  );
  const description =
    app && keymap
      ? generateKeymapDescription(app, keymap)
      : `Keyboard shortcuts cheat sheet for ${appName}`;
  const title =
    app && keymap
      ? keymapPageTitle(app, keymap)
      : `${appName} Keyboard Shortcuts`;
  const path = `/apps/${resolvedParams.slug}/${resolvedParams.keymap}`;

  return {
    title,
    description,
    alternates: createCanonical(path),
    openGraph: createOpenGraph(path, title, description),
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export async function generateStaticParams() {
  return [
    ...getAllShortcuts().applications.flatMap((app) =>
      app.keymaps.map((keymap) => ({
        slug: app.slug,
        keymap: serializeKeymap(keymap),
      })),
    ),
    ...Object.keys(LEGACY_KEYMAP_REDIRECTS).map((path) => {
      const [slug, keymap] = path.split("/");
      return { slug, keymap };
    }),
  ];
}

export default async function SingleApplicationPage({ params }: Props) {
  const resolvedParams = await params;
  const legacyTarget = findLegacyKeymapRedirect(
    resolvedParams.slug,
    resolvedParams.keymap,
  );
  if (legacyTarget) {
    return <RedirectPage to={legacyTarget} label="the new page" />;
  }
  const appShortcuts = getAppShortcutsBySlug(resolvedParams.slug) || notFound();
  const keymap = findKeymap(appShortcuts, resolvedParams.keymap) || notFound();
  const path = `/apps/${appShortcuts.slug}/${serializeKeymap(keymap)}`;
  const category = getAppCategory(appShortcuts.slug);
  const lastModified = getAppLastModified(appShortcuts.slug);
  const relatedApps = getRelatedApps(
    getAllShortcuts().applications,
    appShortcuts.slug,
  );

  return (
    <div className="mx-auto max-w-6xl">
      <JsonLd
        data={createKeymapJsonLd(appShortcuts, keymap, path, {
          category,
          lastModified,
        })}
      />
      <header className="full-band -mt-8 bg-muted pt-6 pb-8 md:-mt-10 md:pt-8 md:pb-10">
        <Breadcrumbs
          items={createAppBreadcrumbs(appShortcuts, path, category)}
        />
        <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 sm:items-start sm:gap-x-7 md:mt-8">
          <AppIcon
            icon={appShortcuts.icon}
            appName={appShortcuts.name}
            size="lg"
            priority
            className="size-16 rounded-2xl sm:size-24 [&_img]:object-contain"
          />
          <div className="contents min-w-0 sm:block">
            <h1 className="text-[clamp(1.75rem,5vw,3.6rem)] leading-[1.02] font-bold tracking-[-0.02em] text-balance">
              {keymapPageTitle(appShortcuts, keymap)}
            </h1>
            <p className="col-span-2 max-w-2xl leading-relaxed text-muted-foreground sm:mt-4">
              {appDescriptions[appShortcuts.slug]}{" "}
              {keymapSummary(appShortcuts, keymap)}
            </p>
            <div className="no-print col-span-2 flex flex-wrap items-center gap-2 sm:mt-5">
              <PrintButton />
              <FavoriteButton
                itemType="app"
                appSlug={appShortcuts.slug}
                label={appShortcuts.name}
                showSignIn
                className="size-10 rounded-lg border bg-card"
              />
              {appShortcuts.source && (
                <Button asChild variant="ghost" size="lg" className="px-3">
                  <Link href={appShortcuts.source}>
                    View source{" "}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              )}
              {lastModified && (
                <p className="px-1 text-sm text-muted-foreground">
                  Updated{" "}
                  <time dateTime={lastModified.toISOString()}>
                    {lastModified.toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC",
                    })}
                  </time>
                </p>
              )}
            </div>
          </div>
        </div>
      </header>
      <AppDetails application={appShortcuts} keymap={keymap} />
      {relatedApps.length > 0 && category && (
        <section
          aria-labelledby="related-title"
          className="no-print full-band -mb-8 bg-muted py-10 md:-mb-10 md:py-14"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="related-title"
              className="text-2xl font-bold tracking-tight md:text-3xl"
            >
              More {category.name.toLowerCase().replace("ai ", "AI ")} shortcuts
            </h2>
            <Link
              href={`/categories/${category.slug}`}
              className="-my-2 shrink-0 py-2 text-sm font-medium underline underline-offset-4"
            >
              See all
            </Link>
          </div>
          <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedApps.map((app) => (
              <li key={app.slug} className="key-tile">
                <Link
                  href={`/apps/${app.slug}/${serializeKeymap(app.keymaps[0])}`}
                  className="flex items-center gap-3.5 rounded-[inherit] px-3.5 py-3"
                >
                  <AppIcon
                    icon={app.icon}
                    appName={app.name}
                    size="md"
                    className="size-11 rounded-xl [&_img]:object-contain"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-display text-[17px] font-semibold">
                      {app.name} shortcuts
                    </span>
                    <span className="block text-[13px] text-muted-foreground">
                      {countShortcuts(app.keymaps[0])} shortcuts
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

const findKeymap = (
  app: AppShortcuts,
  serializedKeymapTitle: string,
): Keymap | undefined => {
  return app.keymaps.find((keymap) =>
    keymapMatchesTitle(keymap, serializedKeymapTitle),
  );
};
