import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SITE_URL = "https://hotkys.com";

/**
 * A page that sends `/all-apps/` to `/all-apps`. The script keeps the query and
 * the anchor; the refresh covers visitors without JavaScript.
 */
export function createRedirectPage(route: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<link rel="canonical" href="${SITE_URL}${route}">
<script>location.replace(${JSON.stringify(route)} + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0;url=${route}">
</head>
<body><a href="${route}">Continue to the page</a></body>
</html>
`;
}

/**
 * The export writes `all-apps.html`, which the static host serves at `/all-apps`
 * only. Adds `all-apps/index.html` next to it, so the address with a slash at
 * the end redirects instead of showing "Page not found".
 */
export function writeTrailingSlashPages(outDir: string): number {
  const pages = fs
    .readdirSync(outDir, { recursive: true, encoding: "utf8" })
    .map((file) => file.split(path.sep).join("/"))
    .filter(
      (file) =>
        file.endsWith(".html") &&
        !/(^|\/)index\.html$/.test(file) &&
        !/^(_|404\.html$)/.test(file),
    );
  let written = 0;
  for (const page of pages) {
    const route = page.slice(0, -".html".length);
    const target = path.join(outDir, route, "index.html");
    if (fs.existsSync(target)) continue;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, createRedirectPage(`/${route}`));
    written++;
  }
  return written;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const count = writeTrailingSlashPages(path.resolve("out"));
  console.log(`Added ${count} trailing-slash redirects.`);
}
