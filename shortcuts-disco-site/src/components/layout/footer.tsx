import Link from "next/link";
import {
  FOOTER_LINKS,
  MAIN_NAV_LINKS,
  SOCIAL_LINKS,
} from "@/lib/constants/navigation";
import { APP_CATEGORIES } from "@/lib/app-categories";

const linkClassName =
  "underline-offset-4 hover:text-foreground hover:underline";

export function Footer() {
  return (
    <footer className="border-t text-sm text-muted-foreground">
      <div className="gutter py-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[3fr_1fr_1fr]">
          <nav aria-label="Categories" className="col-span-2 md:col-span-1">
            <p className="font-display text-base font-semibold text-foreground">
              Shortcuts by category
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3">
              {APP_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/categories/${category.slug}`}
                    className={linkClassName}
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <FooterLinks
            title="Hotkys"
            links={[...FOOTER_LINKS.slice(0, 1), ...MAIN_NAV_LINKS]}
          />
          <FooterLinks
            title="Community"
            links={[...SOCIAL_LINKS, ...FOOTER_LINKS.slice(1)]}
          />
        </div>
        <p className="mt-10">
          Made by{" "}
          <Link
            href="https://solomk.in"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Maksym Solomkin
          </Link>
        </p>
      </div>
    </footer>
  );
}

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title}>
      <p className="font-display text-base font-semibold text-foreground">
        {title}
      </p>
      <ul className="mt-3 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClassName}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
