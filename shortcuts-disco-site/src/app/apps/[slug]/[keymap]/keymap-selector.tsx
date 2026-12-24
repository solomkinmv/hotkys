import Link from "next/link";
import type { Keymap } from "@/lib/model/internal/internal-models";
import { serializeKeymap } from "@/lib/model/keymap-utils";
import { keymapLabel } from "@/lib/seo-utils";

interface KeymapSelectorProps {
  keymaps: Keymap[];
  activeKeymap: string;
  urlPrefix: string;
  baseKeymap?: string;
}

/** Tabs between an app's cheat sheets, as plain links that are in the static HTML. */
export function KeymapSelector({
  keymaps,
  activeKeymap,
  urlPrefix,
  baseKeymap,
}: KeymapSelectorProps) {
  if (keymaps.length < 2) return null;

  return (
    <nav
      aria-label="Keymaps"
      className="no-print flex max-w-full flex-wrap gap-1.5"
    >
      {keymaps.map((keymap) => (
        <Link
          key={keymap.customKeymapId ?? keymap.title}
          href={
            keymap.customKeymapId
              ? `${urlPrefix}/${baseKeymap ?? serializeKeymap(keymaps.find((k) => !k.customKeymapId) ?? keymap)}?keymap=${encodeURIComponent(keymap.customKeymapId)}`
              : `${urlPrefix}/${serializeKeymap(keymap)}`
          }
          aria-current={keymap.title === activeKeymap ? "page" : undefined}
          className="keycap inline-flex min-h-10 items-center px-3.5 text-[15px] hover:bg-accent aria-[current=page]:bg-foreground aria-[current=page]:text-background"
        >
          {keymapLabel(keymap)}
        </Link>
      ))}
    </nav>
  );
}
