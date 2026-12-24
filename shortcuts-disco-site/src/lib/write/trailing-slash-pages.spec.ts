/** @jest-environment node */
import { afterEach, beforeEach, describe, expect, it } from "@jest/globals";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  createRedirectPage,
  writeTrailingSlashPages,
} from "./trailing-slash-pages";

describe("writeTrailingSlashPages", () => {
  let outDir: string;
  const write = (file: string, content = "page") => {
    const target = path.join(outDir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  };

  beforeEach(() => {
    outDir = fs.mkdtempSync(path.join(os.tmpdir(), "trailing-slash-"));
  });
  afterEach(() => fs.rmSync(outDir, { recursive: true, force: true }));

  it("adds a redirect next to every page and leaves the pages alone", () => {
    write("index.html");
    write("404.html");
    write("_not-found.html");
    write("all-apps.html");
    write("apps/figma/default.html");

    expect(writeTrailingSlashPages(outDir)).toBe(2);
    expect(
      fs.readFileSync(path.join(outDir, "all-apps/index.html"), "utf8"),
    ).toBe(createRedirectPage("/all-apps"));
    expect(
      fs.readFileSync(
        path.join(outDir, "apps/figma/default/index.html"),
        "utf8",
      ),
    ).toBe(createRedirectPage("/apps/figma/default"));
    expect(fs.existsSync(path.join(outDir, "404/index.html"))).toBe(false);
    expect(fs.readFileSync(path.join(outDir, "all-apps.html"), "utf8")).toBe(
      "page",
    );
  });

  it("does not replace an index page that already exists", () => {
    write("docs.html");
    write("docs/index.html", "own page");

    expect(writeTrailingSlashPages(outDir)).toBe(0);
    expect(fs.readFileSync(path.join(outDir, "docs/index.html"), "utf8")).toBe(
      "own page",
    );
  });
});

it("points a redirect at the address without the slash", () => {
  const page = createRedirectPage("/all-apps");
  expect(page).toContain(
    '<link rel="canonical" href="https://hotkys.com/all-apps">',
  );
  expect(page).toContain('content="0;url=/all-apps"');
  expect(page).toContain("location.search + location.hash");
});
