import { ApplicationList } from "@/components/list/application-list";
import { HeroKeyboard } from "@/components/home/hero-keyboard";
import { getAllShortcuts, getAppSummaries } from "@/lib/shortcuts";
import { getHeroDemos } from "@/lib/hero-demos";
import { Metadata } from "next";
import {
  createCanonical,
  createHomeJsonLd,
  createOpenGraph,
} from "@/lib/seo-utils";
import { JsonLd } from "@/components/seo/json-ld";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
      <JsonLd data={createHomeJsonLd()} />
      <section
        aria-labelledby="hero-title"
        className="full-band -mt-8 bg-field pt-6 pb-8 text-field-foreground md:-mt-10 md:pt-8 md:pb-10"
      >
        <HeroKeyboard demos={getHeroDemos(getAllShortcuts().applications)}>
          <div>
            <h1
              id="hero-title"
              className="text-[clamp(2.6rem,5.6vw,4.5rem)] leading-[0.98] font-bold tracking-[-0.025em] text-balance"
            >
              Keyboard shortcuts for {APP_COUNT_LABEL} apps
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed md:text-lg">
              Free cheat sheets for Mac, Windows, and Linux. Look one up, search
              it, print it.
            </p>
          </div>
        </HeroKeyboard>
      </section>
      <ApplicationList applications={getAppSummaries()} />
      <section className="full-band mt-16 -mb-8 bg-muted py-12 md:-mb-10 md:py-16">
        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Run shortcuts from Raycast
            </h2>
            <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">
              The free extension finds the shortcuts for the app you’re in, and
              can press the keys for you.
            </p>
            <Button asChild size="lg" className="mt-6">
              <Link href="/raycast-extension">See the Raycast extension</Link>
            </Button>
          </div>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Spotted a missing shortcut?
            </h2>
            <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">
              The whole catalog is open source. Fix a key or add an app on
              GitHub and it shows up here for everyone.
            </p>
            <Button asChild size="lg" variant="outline" className="mt-6">
              <Link href="https://github.com/solomkinmv/hotkys">
                Contribute on GitHub{" "}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AllApplicationsPage;
