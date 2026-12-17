import { ApplicationList } from "@/components/list/application-list";
import { getAppSummaries } from "@/lib/shortcuts";
import { Metadata } from "next";
import {
  createCanonical,
  createOpenGraph,
  createOrganizationJsonLd,
} from "@/lib/seo-utils";
import { JsonLd } from "@/components/seo/json-ld";
import { HeroImage } from "@/components/ui/hero-image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/** "70+" for 74 apps: stays true as the catalog grows between edits. */
const APP_COUNT_LABEL = `${Math.floor(getAppSummaries().length / 10) * 10}+`;
const TITLE = `Hotkys: Keyboard Shortcut Cheat Sheets for ${APP_COUNT_LABEL} Apps`;
const DESCRIPTION = `Free keyboard shortcuts and hotkeys for ${APP_COUNT_LABEL} apps, including Figma, VS Code, Slack, and Chrome. Searchable cheat sheets for Mac, Windows, and Linux.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: createCanonical(""),
  openGraph: createOpenGraph("", TITLE, DESCRIPTION),
};

const AllApplicationsPage = () => {
  return (
    <div className="mx-auto max-w-6xl">
      <JsonLd data={createOrganizationJsonLd()} />
      <section
        aria-labelledby="hero-title"
        className="hero-enter grid items-center gap-4 pb-10 md:grid-cols-[1.05fr_1fr] md:gap-8"
      >
        <div className="py-4 md:py-6">
          <h1
            id="hero-title"
            className="mb-5 flex items-center gap-2 text-sm font-medium text-muted-foreground"
          >
            <span
              className="inline-flex size-6 items-center justify-center rounded-md border bg-card font-mono text-xs"
              aria-hidden="true"
            >
              ⌘
            </span>
            Keyboard shortcut cheat sheets for {APP_COUNT_LABEL} apps
          </h1>
          <p className="max-w-xl text-[clamp(2.75rem,5.5vw,4.25rem)] leading-[1.06] font-semibold tracking-[-0.065em]">
            Less clicking.
            <span className="block text-brand">More clacking.</span>
          </p>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
            Find the right keyboard shortcuts for your favorite apps. Keep them
            close. Make them second nature.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="rounded-xl">
              <a href="#applications">
                Explore apps <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button asChild variant="ghost" className="rounded-xl">
              <Link href="/raycast-extension">
                Get the Raycast extension{" "}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-lg md:max-w-none">
          <HeroImage
            alt="Angled Q, W, E, A, and S keycaps in staggered keyboard rows, with an orange A key"
            sizes="(max-width: 767px) 85vw, 560px"
            className="mx-auto h-52 w-auto object-contain sm:h-72 md:h-auto md:w-full"
          />
        </div>
      </section>
      <ApplicationList applications={getAppSummaries()} />
      <section className="mt-12 flex flex-col gap-5 border-t pt-8 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Built for your everyday apps.
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Free to browse. Open source. Better with your contributions.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-xl">
          <Link href="https://github.com/solomkinmv/hotkys">
            Contribute a shortcut{" "}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </section>
    </div>
  );
};

export default AllApplicationsPage;
