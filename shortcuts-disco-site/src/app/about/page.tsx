import type { Metadata } from "next";
import { HeroImage } from "@/components/ui/hero-image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllShortcuts } from "@/lib/shortcuts";
import {
  createCanonical,
  createOpenGraph,
  DEFAULT_OG_IMAGE,
} from "@/lib/seo-utils";

export const metadata: Metadata = {
  title: "About Hotkys - Keyboard Shortcuts Database",
  description:
    "Hotkys is an open-source keyboard shortcuts database for macOS, Windows, and Linux applications. Learn how to contribute and improve your productivity.",
  alternates: createCanonical("/about"),
  openGraph: createOpenGraph(
    "/about",
    "About Hotkys - Keyboard Shortcuts Database",
    "Hotkys is an open-source keyboard shortcuts database for macOS, Windows, and Linux applications. Learn how to contribute and improve your productivity.",
    DEFAULT_OG_IMAGE,
  ),
};

export default function About() {
  const appCount = getAllShortcuts().applications.length;

  return (
    <div className="mx-auto max-w-6xl">
      <section
        aria-labelledby="about-title"
        className="full-band -mt-8 grid items-center gap-6 bg-field pt-4 pb-10 text-field-foreground md:-mt-10 md:pb-14 md:grid-cols-[1.2fr_1fr] md:gap-12"
      >
        <div className="py-4 md:py-6">
          <p className="mb-4 text-base font-medium">About Hotkys</p>
          <h1
            id="about-title"
            className="text-[clamp(2.6rem,5.6vw,4.5rem)] leading-[0.98] font-bold tracking-[-0.025em] text-balance"
          >
            Small shortcuts. <span className="block">Big difference.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed md:text-lg">
            A home for the keyboard shortcuts that make everyday work feel
            effortless.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/#applications">
              Find your app{" "}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <HeroImage
          alt="Q, W, E, A, and S keycaps in staggered keyboard rows, with an orange A key"
          sizes="(max-width: 767px) 85vw, 480px"
          className="mx-auto h-48 w-auto object-contain sm:h-64 md:h-auto md:w-full"
        />
      </section>

      <dl className="grid gap-6 border-b py-8 sm:grid-cols-[0.8fr_1.2fr_1fr] sm:gap-8">
        <div>
          <dt className="text-sm text-muted-foreground">
            Apps in the collection
          </dt>
          <dd className="mt-1 font-display text-2xl font-semibold">
            {appCount}{" "}
            <span className="ml-2 text-sm font-sans font-normal text-muted-foreground">
              and counting
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Platform support</dt>
          <dd className="mt-1 font-display text-2xl font-semibold">
            macOS, Windows &amp; Linux
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Always open</dt>
          <dd className="mt-1 font-display text-2xl font-semibold">
            Free &amp; open source
          </dd>
        </div>
      </dl>

      <section
        aria-labelledby="why-hotkys-title"
        className="max-w-3xl py-12 md:py-16"
      >
        <h2
          id="why-hotkys-title"
          className="text-3xl font-bold tracking-tight md:text-4xl"
        >
          From looking it up to knowing it.
        </h2>
        <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
          <p>
            The right shortcut keeps you in the flow. Hotkys brings the
            shortcuts for your everyday apps into one searchable collection, so
            you can spend less time hunting through menus.
          </p>
          <p>
            Find your app, choose your platform, and try something new. Sign in
            to save your favorites and build a collection that fits the way you
            work.
          </p>
          <p>
            Prefer to stay at your keyboard? The{" "}
            <Link
              href="/raycast-extension"
              className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-brand"
            >
              Raycast extension
            </Link>{" "}
            finds shortcuts for your current app and lets you run them from
            Raycast.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="contribute-title"
        className="grid grid-cols-1 gap-8 rounded-2xl bg-muted p-6 md:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12"
      >
        <div>
          <h2
            id="contribute-title"
            className="max-w-sm text-3xl leading-tight font-bold tracking-tight md:text-3xl"
          >
            Your favorite shortcut belongs here.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Add an app, fix a shortcut, or fill in a missing platform. Every
            contribution makes the collection more useful for everyone.
          </p>
          <Button
            asChild
            variant="outline"
            className="mt-6 h-auto min-h-9 max-w-full whitespace-normal text-left"
          >
            <Link href="https://github.com/solomkinmv/hotkys/blob/main/CONTRIBUTING.md">
              Read the contribution guide{" "}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <ol className="space-y-6">
          <li className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center keycap text-sm"
            >
              1
            </span>
            <div>
              <h3 className="text-lg leading-tight font-semibold">
                Start with an app
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Create or edit a JSON file in{" "}
                <Link
                  href="https://github.com/solomkinmv/hotkys/tree/main/shortcuts-disco-site/shortcuts-data"
                  className="font-mono text-xs text-foreground underline decoration-border underline-offset-4 hover:decoration-brand"
                >
                  shortcuts-data
                </Link>
                .
              </p>
            </div>
          </li>
          <li className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center keycap text-sm"
            >
              2
            </span>
            <div className="min-w-0">
              <h3 className="text-lg leading-tight font-semibold">
                Add your shortcuts
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Include the app’s platforms, key combinations, and the schema
                below to help your editor validate the file.
              </p>
              <code className="mt-3 block rounded-lg bg-background px-3 py-2 font-mono text-xs leading-relaxed break-words">
                &quot;$schema&quot;:
                &quot;https://hotkys.com/schema/shortcut.schema.json&quot;
              </code>
            </div>
          </li>
          <li className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center keycap text-sm"
            >
              3
            </span>
            <div>
              <h3 className="text-lg leading-tight font-semibold">
                Share it with everyone
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Open a pull request on GitHub so your changes can join the
                collection.
              </p>
            </div>
          </li>
        </ol>
      </section>
    </div>
  );
}
