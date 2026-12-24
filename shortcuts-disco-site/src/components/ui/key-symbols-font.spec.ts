/** @jest-environment node */
import { expect, it } from "@jest/globals";
import { execFileSync } from "node:child_process";
import { baseKeySymbolOverride } from "@/components/ui/shortcut-display";
import { getModifierSymbols } from "@/lib/model/internal/modifiers";

/**
 * Reads the font with the parser that Next.js bundles for next/font. The parser
 * runs in its own process, because it doesn't work inside Jest's sandbox.
 */
function readFontCharacters(file: string): string[] {
  const script = `
    const fontkit = require("next/dist/compiled/@next/font/dist/fontkit").default;
    const font = fontkit(require("node:fs").readFileSync(process.argv[1]));
    console.log(JSON.stringify(font.characterSet));`;
  const codePoints: number[] = JSON.parse(
    execFileSync(process.execPath, ["-e", script, file], { encoding: "utf8" }),
  );
  return codePoints.map((codePoint) => String.fromCodePoint(codePoint));
}

it("has every symbol that a key can show, so no device swaps in an emoji", () => {
  const characters = readFontCharacters("src/assets/fonts/KeySymbols.woff2");
  const symbols = [
    ...Object.values(baseKeySymbolOverride),
    ...getModifierSymbols(["macos"]).values(),
  ]
    .filter((legend) => legend.length === 1)
    // No catalog page shows the Windows key on a Mac, and ⊞ has no emoji form.
    .filter((symbol) => symbol !== "⊞");

  expect(symbols).toContain("↩");
  expect(characters).toEqual(expect.arrayContaining(symbols));
  // Letters must fall through to the text fonts.
  expect(characters).not.toContain("A");
});
