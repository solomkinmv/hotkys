import { describe, expect, it } from "@jest/globals";
import fs from "node:fs";
import path from "node:path";
import { ShortcutsParser } from "@/lib/load/input-parser";
import type { InputApp } from "@/lib/model/input/input-models";
import { getHeroDemos } from "./hero-demos";

const catalog = new ShortcutsParser().parseInputShortcuts(
  fs
    .readdirSync(path.join(process.cwd(), "shortcuts-data"))
    .filter((name) => name.endsWith(".json"))
    .map(
      (name) =>
        JSON.parse(
          fs.readFileSync(
            path.join(process.cwd(), "shortcuts-data", name),
            "utf8",
          ),
        ) as InputApp,
    ),
);

describe("getHeroDemos", () => {
  it("takes every home page example from the catalog", () => {
    const demos = getHeroDemos(catalog);
    expect(demos).toHaveLength(6);
    expect(demos[0]).toMatchObject({
      appName: "Google Chrome",
      title: "Reopen Closed Tab",
      href: "/apps/google-chrome/default",
      keys: ["shift", "cmd", "t"],
    });
  });

  it("leaves out examples the catalog no longer has", () => {
    expect(getHeroDemos([])).toEqual([]);
  });
});
