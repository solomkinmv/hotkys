import { execFileSync } from "child_process";
import path from "path";

/**
 * Last commit date of an app's catalog file, for sitemap lastmod. Returns
 * undefined when git history isn't available (such as a shallow clone), so
 * the sitemap leaves lastmod out instead of claiming every page changed today.
 */
export function getAppLastModified(slug: string): Date | undefined {
  try {
    const output = execFileSync(
      "git",
      [
        "log",
        "-1",
        "--format=%cI",
        "--",
        path.join(process.cwd(), "shortcuts-data", `${slug}.json`),
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    return output ? new Date(output) : undefined;
  } catch {
    return undefined;
  }
}
