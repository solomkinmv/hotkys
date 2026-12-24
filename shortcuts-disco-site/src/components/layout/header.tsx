/* eslint-disable @next/next/no-img-element -- next/image cannot emit a srcset with images.unoptimized in a static export. */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { MAIN_NAV_LINKS } from "@/lib/constants/navigation";
import { HydratedLink } from "@/components/ui/hydrated-link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { UserMenu } from "@/components/auth/user-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  getLogoSrcSet,
  getLogoVariantPath,
  LOGO_IMAGE,
} from "@/lib/utils/image-variants";

const links = [
  { href: "/#applications", label: "Apps" },
  { href: "/favorites", label: "Favorites", accountOnly: true },
  { href: "/my-shortcuts", label: "My shortcuts", accountOnly: true },
  ...MAIN_NAV_LINKS,
];

export function Header() {
  const pathname = usePathname();
  // These pages open with an orange band, and the header is part of it.
  const onField =
    ["/", "/about", "/raycast-extension"].includes(pathname) ||
    pathname.startsWith("/categories/");
  return (
    <header
      className={cn(
        onField ? "bg-field text-field-foreground" : "border-b bg-background",
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-3"
      >
        Skip to content
      </a>
      <div className="gutter flex h-18 items-center justify-between gap-4">
        <Link href="/" aria-label="Hotkys home" className="shrink-0">
          <img
            src={`/${getLogoVariantPath(1)}`}
            srcSet={getLogoSrcSet()}
            alt="Hotkys"
            width={LOGO_IMAGE.width}
            height={LOGO_IMAGE.height}
            decoding="async"
          />
        </Link>
        <nav
          aria-label="Main navigation"
          className="mr-auto ml-8 hidden items-center gap-7 lg:flex"
        >
          {links.map((link) => {
            const NavLink =
              "accountOnly" in link && link.accountOnly ? HydratedLink : Link;
            return (
              <NavLink
                key={link.href}
                href={link.href}
                aria-current={
                  (
                    link.href === "/#applications"
                      ? pathname === "/" || pathname.startsWith("/apps/")
                      : pathname === link.href
                  )
                    ? "page"
                    : undefined
                }
                className={cn(
                  "text-[15px] font-medium underline-offset-8 hover:underline",
                  (link.href === "/#applications"
                    ? pathname === "/" || pathname.startsWith("/apps/")
                    : pathname === link.href) && "underline decoration-2",
                )}
              >
                {link.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent className="w-72">
              <SheetHeader>
                <SheetTitle>Hotkys</SheetTitle>
              </SheetHeader>
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 px-4"
              >
                {links.map((link) => (
                  <SheetClose key={link.href} asChild>
                    <Link
                      href={link.href}
                      className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
