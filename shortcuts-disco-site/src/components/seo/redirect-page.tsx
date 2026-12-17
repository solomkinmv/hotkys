import Link from "next/link";

interface RedirectPageProps {
  /** Site path to send the visitor to, such as "/apps/kitty/default". */
  to: string;
  label: string;
}

/**
 * GitHub Pages can't send HTTP redirects, so moved or alias URLs render this
 * page: an instant meta refresh (which Google treats as a permanent redirect)
 * plus a link for anyone whose browser ignores it. Pair it with a canonical
 * to the same target in the route's metadata.
 */
export function RedirectPage({ to, label }: RedirectPageProps) {
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <p className="mx-auto max-w-6xl text-muted-foreground">
        Redirecting to{" "}
        <Link href={to} className="underline underline-offset-4">
          {label}
        </Link>
        …
      </p>
    </>
  );
}
