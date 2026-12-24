"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Fuse from "fuse.js";
import { ArrowRight, Search } from "lucide-react";
import type { Platform } from "@/lib/model/internal/internal-models";
import type { AppSummary } from "@/lib/model/internal/app-summary";
import { SearchBar } from "@/components/ui/search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/app-icon";
import { PlatformFilter } from "@/components/ui/platform-filter";
import { FavoriteButton } from "@/components/favorites/favorite-button";
import { useKeyboardNavigation } from "@/lib/hooks/use-keyboard-navigation";
import { usePlatformFilter } from "@/lib/hooks/use-platform-filter";
import { usePlatform } from "@/lib/hooks/use-platform";
import { useMergedAppSummaries } from "@/lib/hooks/use-merged-app-summaries";
import { useFavorites } from "@/lib/hooks/use-favorites";
import { useAuth } from "@/components/auth/auth-provider";
import { getLoginHref } from "@/lib/auth/redirect";
import { HydratedLink } from "@/components/ui/hydrated-link";
import { serializeKeymap } from "@/lib/model/keymap-utils";
import {
  getAppPlatforms,
  appMatchesPlatformFilter,
} from "@/lib/utils/platform-helpers";
import { formatPlatformsForSearch } from "@/lib/seo-utils";
import { cn } from "@/lib/utils";
import { appDescriptions } from "@/lib/app-descriptions";
import { groupAppsByCategory } from "@/lib/app-categories";

const CUSTOM_APP_SLUG_PREFIX = "custom-";

function getAppKeymapUrl(
  app: AppSummary,
  userPlatform: Platform,
  publicCatalog: AppSummary[],
): string {
  if (isCustomApp(app)) {
    return `/my-shortcuts?app=${encodeURIComponent(app.slug.slice(CUSTOM_APP_SLUG_PREFIX.length))}`;
  }
  const bestKeymap =
    app.keymaps.find((k) => k.platforms?.includes(userPlatform)) ??
    app.keymaps[0];
  if (bestKeymap?.customKeymapId) {
    const base = publicCatalog.find((a) => a.slug === app.slug)?.keymaps[0];
    return `/apps/${app.slug}${base ? `/${serializeKeymap(base)}` : ""}?keymap=${encodeURIComponent(bestKeymap.customKeymapId)}`;
  }
  return bestKeymap
    ? `/apps/${app.slug}/${serializeKeymap(bestKeymap)}`
    : `/apps/${app.slug}`;
}

function isCustomApp(app: AppSummary): boolean {
  return app.slug.startsWith(CUSTOM_APP_SLUG_PREFIX);
}

export function ApplicationList({
  applications,
}: {
  applications: AppSummary[];
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const userPlatform = usePlatform();
  const { platformFilter, setPlatformFilter } = usePlatformFilter();
  const { applications: mergedApplications } =
    useMergedAppSummaries(applications);
  const { user, isLoading: authLoading, isUnavailable } = useAuth();
  const { favorites, isLoading: favoritesLoading } = useFavorites();

  const filteredByPlatform = useMemo(
    () =>
      mergedApplications.filter((app) =>
        appMatchesPlatformFilter(app, platformFilter),
      ),
    [mergedApplications, platformFilter],
  );
  const fuse = useMemo(
    () => new Fuse(filteredByPlatform, { keys: ["name"], includeScore: true }),
    [filteredByPlatform],
  );
  const isSearching = Boolean(searchTerm.trim());
  // Search results are one ranked list; otherwise apps sit under their category.
  const groups = useMemo(
    () =>
      isSearching
        ? [
            {
              category: undefined,
              apps: fuse.search(searchTerm.trim()).map((result) => result.item),
            },
          ]
        : groupAppsByCategory(filteredByPlatform),
    [isSearching, searchTerm, filteredByPlatform, fuse],
  );
  const appShortcuts = useMemo(
    () => groups.flatMap((group) => group.apps),
    [groups],
  );
  const favoriteApps = mergedApplications.filter((app) =>
    favorites.some(
      (favorite) =>
        favorite.itemType === "app" &&
        (favorite.customAppId
          ? favorite.customAppId === app.customAppId
          : favorite.appSlug === app.slug),
    ),
  );
  const { selectedIndex, itemRefs, scopeRef } = useKeyboardNavigation(
    appShortcuts,
    undefined,
    (app) => getAppKeymapUrl(app, platformFilter ?? userPlatform, applications),
    {
      scope: "search",
      resetKey: appShortcuts.map((app) => app.slug).join("|"),
    },
  );

  const handleSearch = (value: string) => {
    if (!isSearching && value.trim()) {
      // Bring the results up when the search starts from below the hero.
      const section = scopeRef.current;
      if (section && section.getBoundingClientRect().top > 0)
        section.scrollIntoView?.();
    }
    setSearchTerm(value);
  };

  const renderApp = (app: AppSummary, index: number) => {
    const platform = platformFilter ?? userPlatform;
    const keymap =
      app.keymaps.find((k) => k.platforms?.includes(platform)) ??
      app.keymaps[0];
    const count = keymap?.shortcutCount ?? 0;
    const platforms = formatPlatformsForSearch(getAppPlatforms(app));
    return (
      <div
        key={app.slug}
        ref={(element) => {
          itemRefs.current[index] = element;
        }}
        className={cn(
          "key-tile relative scroll-mt-36",
          selectedIndex === index && "outline-2 outline-offset-2 outline-ring",
        )}
      >
        <Link
          href={getAppKeymapUrl(app, platform, applications)}
          className="flex h-full items-center gap-3.5 rounded-[inherit] py-3 pr-12 pl-3.5"
          aria-label={`${app.name}, ${count} shortcuts`}
          aria-describedby={`app-description-${app.slug}`}
        >
          <AppIcon
            icon={app.icon}
            appName={app.name}
            size="md"
            className="size-11 rounded-xl bg-transparent [&_img]:object-contain"
          />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2">
              <span className="truncate font-display text-[17px] leading-tight font-semibold">
                {app.name}
              </span>
              {isCustomApp(app) && <Badge variant="secondary">Custom</Badge>}
            </span>
            <span
              id={`app-description-${app.slug}`}
              className="mt-0.5 hidden truncate text-[13px] text-muted-foreground sm:block"
            >
              {appDescriptions[app.slug] ??
                (isCustomApp(app)
                  ? "Your personal shortcuts, collected in one place."
                  : "Keyboard shortcuts for your everyday workflow.")}
            </span>
            <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
              {count} shortcuts{platforms && ` · ${platforms}`}
            </span>
          </span>
        </Link>
        {!isCustomApp(app) && (
          <FavoriteButton
            itemType="app"
            appSlug={app.slug}
            label={app.name}
            showSignIn
            className="absolute top-1/2 right-2 size-9 -translate-y-1/2 rounded-lg text-muted-foreground"
          />
        )}
      </div>
    );
  };

  const groupOffsets = groups.map((_, groupIndex) =>
    groups
      .slice(0, groupIndex)
      .reduce((total, group) => total + group.apps.length, 0),
  );

  return (
    <section
      id="applications"
      ref={scopeRef}
      aria-labelledby="applications-title"
      className="scroll-mt-0"
    >
      <h2 id="applications-title" className="sr-only">
        All apps
      </h2>
      <div className="full-band sticky top-0 z-20 border-b bg-background/95 pt-4 pb-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <SearchBar
            aria-label="Search applications"
            placeholder="Search apps, like Figma or VS Code…"
            value={searchTerm}
            onChange={(event) => handleSearch(event.currentTarget.value)}
            className="h-12 rounded-xl border-key-edge bg-card pr-3 sm:pr-20 pl-10 text-base"
          />
          <PlatformFilter
            platformFilter={platformFilter}
            setPlatformFilter={setPlatformFilter}
          />
        </div>
        {!isSearching && (
          <nav
            aria-label="App categories"
            className="-mx-5 mt-2 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none]"
          >
            {groups.map(({ category }) => (
              <a
                key={category?.slug ?? "more"}
                href={`#${category?.slug ?? "more"}`}
                className="shrink-0 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground first:-ml-2.5 hover:bg-accent hover:text-foreground focus-visible:outline-offset-[-2px]"
              >
                {category?.name ?? "More apps"}
              </a>
            ))}
          </nav>
        )}
      </div>

      {user && (
        <section
          aria-labelledby="favorites-title"
          hidden={isUnavailable}
          className="mt-8"
        >
          <h2
            id="favorites-title"
            className="text-2xl font-bold tracking-tight"
          >
            Your favorites
          </h2>
          {favoritesLoading ? (
            <p role="status" className="mt-3 text-sm text-muted-foreground">
              Loading your favorites…
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {favoriteApps.slice(0, 6).map((app) => (
                <Link
                  key={app.slug}
                  href={getAppKeymapUrl(app, userPlatform, applications)}
                  className="key-tile flex items-center gap-2 px-3 py-2 text-sm font-medium"
                >
                  <AppIcon
                    icon={app.icon}
                    appName={app.name}
                    className="size-6"
                  />
                  {app.name}
                </Link>
              ))}
              {favorites.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Tap a star below to save your first app.
                </p>
              )}
              <Button asChild variant="ghost" size="sm">
                <Link href="/favorites">
                  View favorites{" "}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          )}
        </section>
      )}

      <p
        role="status"
        aria-live="polite"
        className={cn(
          "mt-5 text-sm text-muted-foreground",
          !isSearching && !platformFilter && "sr-only",
        )}
      >
        {isSearching || platformFilter
          ? `${appShortcuts.length} matching ${appShortcuts.length === 1 ? "app" : "apps"}`
          : `${mergedApplications.length} apps`}
      </p>
      {appShortcuts.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-muted px-6 py-14 text-center">
          <Search
            className="mx-auto mb-4 size-6 text-muted-foreground"
            aria-hidden="true"
          />
          <h3 className="text-xl font-semibold">No apps found</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Try another name or choose a different platform.
          </p>
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => {
              setSearchTerm("");
              setPlatformFilter(null);
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        groups.map(({ category, apps }, groupIndex) => (
          <div
            key={category?.slug ?? "more"}
            id={isSearching ? undefined : (category?.slug ?? "more")}
            className={cn("scroll-mt-36", isSearching ? "mt-4" : "mt-10")}
          >
            {!isSearching && (
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h3 className="text-2xl font-bold tracking-tight">
                  {category?.name ?? "More apps"}
                </h3>
                {category && (
                  <Link
                    href={`/categories/${category.slug}`}
                    aria-label={`${category.name} shortcuts overview`}
                    className="shrink-0 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Overview
                  </Link>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {apps.map((app, index) =>
                renderApp(app, groupOffsets[groupIndex] + index),
              )}
            </div>
          </div>
        ))
      )}
      <p className="mt-10 text-muted-foreground">
        Missing an app?{" "}
        <HydratedLink
          href="/my-shortcuts"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Add your own shortcuts
        </HydratedLink>{" "}
        to a private collection.
        {!user && !authLoading && !isUnavailable && (
          <>
            {" "}
            <HydratedLink
              href={getLoginHref("/")}
              className="font-medium text-foreground underline underline-offset-4"
            >
              Sign in
            </HydratedLink>{" "}
            to save favorites.
          </>
        )}
      </p>
    </section>
  );
}
