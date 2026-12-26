import Link from "next/link";
import type { ReactNode } from "react";

/** An underlined link for the second choice beside a `SquareLink`, tall enough to tap. */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const className =
    "inline-flex min-h-11 items-center text-body underline decoration-ink-500 underline-offset-4 transition-colors duration-fast hover:decoration-brand";
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
