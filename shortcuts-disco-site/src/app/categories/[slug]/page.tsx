import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { AppIcon } from "@/components/ui/app-icon";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ShortcutDisplay } from "@/components/ui/shortcut-display";
import {
  APP_CATEGORIES,
  groupAppsByCategory,
  type AppCategory,
} from "@/lib/app-categories";
import { appDescriptions } from "@/lib/app-descriptions";
import type { AppShortcuts } from "@/lib/model/internal/internal-models";
import { serializeKeymap } from "@/lib/model/keymap-utils";
import {
  countShortcuts,
  createCanonical,
  createCategoryJsonLd,
  createOpenGraph,
  DEFAULT_OG_IMAGE,
  keymapLabel,
} from "@/lib/seo-utils";
import { getAllShortcuts } from "@/lib/shortcuts";

interface Props {
  params: Promise<{ slug: string }>;
}

const SAMPLE_SIZE = 4;

export const dynamicParams = false;

function getCategories() {
  return groupAppsByCategory(getAllShortcuts().applications).filter(
    (group): group is { category: AppCategory; apps: AppShortcuts[] } =>
      group.category !== null,
  );
}

function findCategory(slug: string) {
  return getCategories().find(({ category }) => category.slug === slug);
}

/** "Figma, Framer, and Sketch", with as many names as fit a snippet. */
function listNames(apps: AppShortcuts[]): string {
  const names = apps.slice(0, 5).map((app) => app.name);
  if (apps.length > names.length)
    return `${names.join(", ")}, and ${apps.length - names.length} more`;
  if (names.length < 3) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function generateStaticParams() {
  return getCategories().map(({ category }) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const group = findCategory(slug);
  if (!group) return {};
  const { category, apps } = group;
  const description = `Free cheat sheets for ${listNames(apps)}. ${category.description}`;
  const path = `/categories/${category.slug}`;
  return {
    title: category.heading,
    description,
    alternates: createCanonical(path),
    openGraph: createOpenGraph(
      path,
      category.heading,
      description,
      DEFAULT_OG_IMAGE,
    ),
  };
}

/**
 * One shortcut from each of the app's first sections, then a second from each,
 * and so on, until there are enough. Multi-step shortcuts are left out.
 */
function sampleShortcuts({ keymaps: [keymap] }: AppShortcuts) {
  return keymap.sections
    .flatMap((section, sectionIndex) =>
      section.hotkeys
        .filter((hotkey) => hotkey.sequence.length === 1)
        .map((hotkey, round) => ({ hotkey, round, sectionIndex })),
    )
    .sort((a, b) => a.round - b.round || a.sectionIndex - b.sectionIndex)
    .slice(0, SAMPLE_SIZE)
    .map(({ hotkey }) => hotkey);
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const { category, apps } = findCategory(slug) ?? notFound();

  return (
    <div className="mx-auto max-w-6xl">
      <JsonLd data={createCategoryJsonLd(category, apps)} />
      <header className="full-band -mt-8 bg-field py-8 text-field-foreground md:-mt-10 md:py-12 [&_nav_*]:text-field-foreground">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: category.name, path: `/categories/${category.slug}` },
          ]}
        />
        <h1 className="mt-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-balance md:text-6xl">
          {category.heading}
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed md:text-lg">
          {category.description} Pick one of {apps.length} apps for its full
          cheat sheet.
        </p>
      </header>
      <ul className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2">
        {apps.map((app) => {
          const [keymap] = app.keymaps;
          return (
            <li key={app.slug} className="min-w-0">
              <div className="flex items-center gap-4">
                <AppIcon
                  icon={app.icon}
                  appName={app.name}
                  size="md"
                  className="size-12 rounded-xl [&_img]:object-contain"
                />
                <div className="min-w-0">
                  <h2 className="text-2xl leading-tight font-bold tracking-tight">
                    <Link
                      href={`/apps/${app.slug}/${serializeKeymap(keymap)}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {app.name} shortcuts
                    </Link>
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {appDescriptions[app.slug]}
                  </p>
                </div>
              </div>
              <ul className="mt-4 divide-y border-y">
                {sampleShortcuts(app).map((shortcut, index) => (
                  <li
                    key={index}
                    className="flex min-h-12 items-center justify-between gap-4 py-2 text-sm"
                  >
                    <span className="min-w-0">{shortcut.title}</span>
                    <ShortcutDisplay
                      shortcut={shortcut}
                      platforms={keymap.platforms}
                      className="shrink-0"
                    />
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {app.keymaps.map((item) => (
                  <Link
                    key={item.title}
                    href={`/apps/${app.slug}/${serializeKeymap(item)}`}
                    className="font-medium underline decoration-border underline-offset-4 hover:decoration-current"
                  >
                    {`All ${countShortcuts(item)} for ${keymapLabel(item)}`}
                  </Link>
                ))}
              </p>
            </li>
          );
        })}
      </ul>
      <nav
        aria-label="Other categories"
        className="mt-16 flex flex-wrap gap-2 border-t pt-8"
      >
        {APP_CATEGORIES.filter((other) => other !== category)
          .filter((other) => findCategory(other.slug))
          .map((other) => (
            <Link
              key={other.slug}
              href={`/categories/${other.slug}`}
              className="key-tile px-4 py-2 font-display font-semibold"
            >
              {other.name}
            </Link>
          ))}
      </nav>
    </div>
  );
}
