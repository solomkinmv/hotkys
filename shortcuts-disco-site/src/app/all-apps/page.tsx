import type { Metadata } from "next";
import Link from "next/link";
import { getAllShortcuts } from "@/lib/shortcuts";
import { serializeKeymap } from "@/lib/model/keymap-utils";
import { JsonLd } from "@/components/seo/json-ld";
import {
  createAllAppsJsonLd,
  createCanonical,
  createOpenGraph,
  DEFAULT_OG_IMAGE,
  keymapLabel,
} from "@/lib/seo-utils";

const TITLE = "All Apps - Keyboard Shortcut Cheat Sheets";
const DESCRIPTION =
  "Browse every app in the Hotkys catalog and jump straight to its macOS, Windows, or Linux keyboard shortcut cheat sheet.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: createCanonical("/all-apps"),
  openGraph: createOpenGraph("/all-apps", TITLE, DESCRIPTION, DEFAULT_OG_IMAGE),
};

export default function AllAppsPage() {
  const applications = [...getAllShortcuts().applications].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const byLetter = new Map<string, typeof applications>();
  for (const app of applications) {
    const first = app.name[0].toUpperCase();
    const letter = /[A-Z]/.test(first) ? first : "#";
    byLetter.set(letter, [...(byLetter.get(letter) ?? []), app]);
  }

  return (
    <div className="mx-auto max-w-6xl">
      <JsonLd data={createAllAppsJsonLd(applications)} />
      <h1 className="text-4xl leading-[1.02] font-bold tracking-tight md:text-6xl">
        All apps, A to Z
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
        All {applications.length} apps in the Hotkys catalog, with a cheat sheet
        for each platform or mode.
      </p>
      <div className="mt-10 gap-x-10 sm:columns-2 lg:columns-3">
        {[...byLetter].map(([letter, apps]) => (
          <section
            key={letter}
            aria-label={letter}
            className="mb-8 break-inside-avoid"
          >
            <p
              aria-hidden="true"
              className="keycap mb-2 inline-flex size-10 items-center justify-center text-lg"
            >
              {letter}
            </p>
            <ul className="divide-y border-y">
              {apps.map((app) => (
                <li
                  key={app.slug}
                  className="flex min-h-11 flex-wrap items-center justify-between gap-x-4"
                >
                  <h2 className="font-semibold">
                    <Link
                      href={`/apps/${app.slug}/${serializeKeymap(app.keymaps[0])}`}
                      className="block py-2.5 underline-offset-4 hover:underline"
                    >
                      {app.name}
                    </Link>
                  </h2>
                  <ul className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                    {app.keymaps.map((keymap) => (
                      <li key={keymap.title}>
                        <Link
                          href={`/apps/${app.slug}/${serializeKeymap(keymap)}`}
                          className="block py-2.5 underline-offset-4 hover:text-foreground hover:underline"
                        >
                          {keymapLabel(keymap)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
