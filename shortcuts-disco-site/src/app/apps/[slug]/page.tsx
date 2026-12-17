import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllShortcuts, getAppShortcutsBySlug } from "@/lib/shortcuts";
import { serializeKeymap } from "@/lib/model/keymap-utils";
import { createCanonical } from "@/lib/seo-utils";
import {
  findLegacyAppRedirect,
  LEGACY_APP_REDIRECTS,
} from "@/lib/legacy-redirects";
import { RedirectPage } from "@/components/seo/redirect-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return [
    ...getAllShortcuts().applications.map((app) => ({ slug: app.slug })),
    ...Object.keys(LEGACY_APP_REDIRECTS).map((slug) => ({ slug })),
  ];
}

function resolveTarget(slug: string): { to: string; label: string } | null {
  const legacy = findLegacyAppRedirect(slug);
  if (legacy) return { to: legacy, label: "the new page" };
  const app = getAppShortcutsBySlug(slug);
  const defaultKeymap = app?.keymaps[0];
  if (!app || !defaultKeymap) return null;
  return {
    to: `/apps/${slug}/${serializeKeymap(defaultKeymap)}`,
    label: `${app.name} keyboard shortcuts`,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const target = resolveTarget(slug);
  if (!target) return {};
  return {
    title: findLegacyAppRedirect(slug) ? "Redirecting" : target.label,
    alternates: createCanonical(target.to),
  };
}

export default async function SlugPage({ params }: Props) {
  const { slug } = await params;
  const target = resolveTarget(slug) ?? notFound();
  return <RedirectPage to={target.to} label={target.label} />;
}
