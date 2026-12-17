import Link from "next/link";

// A static export cannot send HTTP redirects, so moved pages use an instant
// meta refresh, which search engines treat as a permanent redirect.
export function LegacyRedirect({ to }: { to: string }) {
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${to}`} />
      <p className="mx-auto max-w-xl text-sm text-muted-foreground">
        This page has moved to{" "}
        <Link href={to} className="underline underline-offset-4">
          {to}
        </Link>
        .
      </p>
    </>
  );
}
