import Link from "next/link";
import type { Breadcrumb } from "@/lib/seo-utils";

/** Trail to the current page, which is the last crumb and not a link. */
export function Breadcrumbs({ items }: { items: Breadcrumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="no-print text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
        {items.map(({ name, path }, index) =>
          index === items.length - 1 ? (
            <li key={path} aria-current="page">
              {name}
            </li>
          ) : (
            <li key={path} className="flex items-center gap-2">
              <Link
                href={path}
                className="-my-1.5 py-1.5 underline-offset-4 hover:text-foreground hover:underline"
              >
                {name}
              </Link>
              <span aria-hidden="true">/</span>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
