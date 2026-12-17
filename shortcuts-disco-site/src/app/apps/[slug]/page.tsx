import { redirect } from "next/navigation";
import { getAllShortcuts, getAppShortcutsBySlug } from "@/lib/shortcuts";
import { notFound } from "next/navigation";
import { serializeKeymap } from "@/lib/model/keymap-utils";
import type { Metadata } from "next";
import { LegacyRedirect } from "@/components/seo/legacy-redirect";
import { createCanonical } from "@/lib/seo-utils";
import { findLegacyAppRedirect, legacyAppParams } from "@/lib/legacy-redirects";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return [
    ...getAllShortcuts().applications.map((app) => ({ slug: app.slug })),
    ...legacyAppParams(),
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const legacyTarget = findLegacyAppRedirect((await params).slug);
  return legacyTarget ? { alternates: createCanonical(legacyTarget) } : {};
}

export default async function SlugPage({ params }: Props) {
  const { slug } = await params;
  const legacyTarget = findLegacyAppRedirect(slug);
  if (legacyTarget) {
    return <LegacyRedirect to={legacyTarget} />;
  }
  const app = getAppShortcutsBySlug(slug) ?? notFound();
  const defaultKeymap = app.keymaps[0];
  if (!defaultKeymap) {
    notFound();
  }
  redirect(`/apps/${slug}/${serializeKeymap(defaultKeymap)}`);
}
