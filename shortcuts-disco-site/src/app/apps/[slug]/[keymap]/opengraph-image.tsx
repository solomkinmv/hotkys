import { ImageResponse } from "next/og";
import { getAppShortcutsBySlug, getAllShortcuts } from "@/lib/shortcuts";
import { keymapMatchesTitle, serializeKeymap } from "@/lib/model/keymap-utils";
import { readFile } from "fs/promises";
import { join } from "path";
import {
  AtomicShortcut,
  Platform,
  SectionShortcut,
} from "@/lib/model/internal/internal-models";
import { getModifierSymbols } from "@/lib/model/internal/modifiers";
import { keymapHeading } from "@/lib/seo-utils";
import { getIconUrl } from "@/lib/utils/icon-helpers";

export const dynamic = "force-static";

export const alt = "App Shortcuts Cheat Sheet";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const baseKeySymbols: Record<string, string> = {
  left: "←",
  right: "→",
  up: "↑",
  down: "↓",
  pageup: "PgUp",
  pagedown: "PgDn",
  home: "Home",
  end: "End",
  space: "Space",
  capslock: "⇪",
  backspace: "⌫",
  tab: "⇥",
  esc: "Esc",
  enter: "↩",
};

function formatBaseKey(base: string): string {
  return baseKeySymbols[base] ?? base.toUpperCase();
}

function getShortcutKeys(
  shortcut: SectionShortcut,
  platforms?: Platform[],
): string[][] {
  const symbols = getModifierSymbols(platforms);

  return shortcut.sequence.map((atomic: AtomicShortcut) => {
    const modifiers = atomic.modifiers.map((m) => symbols.get(m) ?? m);
    const base = formatBaseKey(atomic.base);
    return [...modifiers, base];
  });
}

// The site's palette as hex, because Satori can't read the CSS variables.
const INK = "#200c2c";
const FIELD = "#ff7033";

const kbdStyle = {
  backgroundColor: "white",
  border: `2px solid ${INK}`,
  borderBottomWidth: "4px",
  borderRadius: "7px",
  padding: "0 7px",
  fontSize: 18,
  color: INK,
  height: "32px",
  minWidth: "30px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export async function generateStaticParams() {
  return getAllShortcuts().applications.flatMap((app) =>
    app.keymaps.map((keymap) => ({
      slug: app.slug,
      keymap: serializeKeymap(keymap),
    })),
  );
}

// Load logo as base64 data URI
async function loadLogo(): Promise<string> {
  return loadPng("hotkys-logo-300x166.png");
}

async function loadPng(publicPath: string): Promise<string> {
  const bytes = await readFile(join(process.cwd(), "public", publicPath));
  return `data:image/png;base64,${bytes.toString("base64")}`;
}

/** The app's icon, when the catalog bundles it as a PNG. */
async function loadAppIcon(icon?: string): Promise<string | undefined> {
  const url = getIconUrl(icon);
  if (!url || !/^\/icons\/[\w.-]+\.png$/.test(url)) return undefined;
  return loadPng(url.slice(1)).catch(() => undefined);
}

const fontDefinitions = [
  { file: "NotoSans-Regular.ttf", name: "Noto Sans", weight: 400 as const },
  { file: "NotoSans-Bold.ttf", name: "Noto Sans", weight: 700 as const },
  {
    file: "NotoSansSymbols-Regular.ttf",
    name: "Noto Sans Symbols",
    weight: 400 as const,
  },
  {
    file: "NotoSansMath-Regular.ttf",
    name: "Noto Sans Math",
    weight: 400 as const,
  },
  {
    file: "NotoSansSymbols2-Regular.ttf",
    name: "Noto Sans Symbols 2",
    weight: 400 as const,
  },
];
async function loadFonts() {
  return Promise.all(
    fontDefinitions.map(async ({ file, name, weight }) => {
      const bytes = await readFile(
        join(process.cwd(), "src/assets/fonts", file),
      );
      if (
        bytes.readUInt32BE(0) !== 0x00010000 &&
        bytes.toString("ascii", 0, 4) !== "OTTO"
      )
        throw new Error(`Invalid social-card font: ${file}`);
      return {
        name,
        weight,
        style: "normal" as const,
        data: bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength,
        ) as ArrayBuffer,
      };
    }),
  );
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string; keymap: string }>;
}) {
  const resolvedParams = await params;
  const app = getAppShortcutsBySlug(resolvedParams.slug);

  if (!app) {
    return new ImageResponse(
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          backgroundColor: FIELD,
          color: INK,
          fontSize: 48,
        }}
      >
        App not found
      </div>,
      { ...size },
    );
  }

  const [fonts, logoSrc, iconSrc] = await Promise.all([
    loadFonts(),
    loadLogo(),
    loadAppIcon(app.icon),
  ]);
  const keymap =
    app.keymaps.find((k) => keymapMatchesTitle(k, resolvedParams.keymap)) ??
    app.keymaps[0];
  const shortcuts = keymap.sections
    .flatMap((section) => section.hotkeys)
    .filter((hotkey) => hotkey.sequence.length === 1)
    .slice(0, 8);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        backgroundColor: FIELD,
        color: INK,
        padding: "52px 56px",
        fontFamily:
          "Noto Sans, Noto Sans Symbols, Noto Sans Symbols 2, Noto Sans Math",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        {iconSrc && (
          <img
            alt=""
            src={iconSrc}
            width={120}
            height={120}
            style={{ objectFit: "contain", marginRight: "32px" }}
          />
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <span
            style={{
              fontSize: app.name.length > 18 ? 52 : 68,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
            }}
          >
            {app.name}
          </span>
          <span style={{ fontSize: 32, lineHeight: 1.3 }}>
            {keymapHeading(keymap)}
          </span>
        </div>
        <img
          alt=""
          src={logoSrc}
          width={152}
          height={84}
          style={{ objectFit: "contain" }}
        />
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          marginTop: "auto",
          backgroundColor: "white",
          border: `3px solid ${INK}`,
          borderBottomWidth: "10px",
          borderRadius: "20px",
          padding: "16px 32px",
        }}
      >
        {shortcuts.map((shortcut, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "488px",
              height: "68px",
              fontSize: 22,
            }}
          >
            <span
              style={{
                flex: 1,
                marginRight: "16px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {shortcut.title}
            </span>
            <div style={{ display: "flex", gap: "5px" }}>
              {getShortcutKeys(shortcut, keymap.platforms)[0].map(
                (key, keyIndex) => (
                  <span key={keyIndex} style={kbdStyle}>
                    {key}
                  </span>
                ),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>,
    { ...size, fonts },
  );
}
