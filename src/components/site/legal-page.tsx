import type { ReactNode } from "react";
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PolicyPage } from "@/content";
import { SiteNav } from "./site-nav";
import { SiteFooter } from "./site-footer";

const longDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

/** Links in Studio text: pages on this site go through next/link. */
const components: PortableTextComponents = {
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? "";
      const className =
        "text-foreground underline decoration-rule underline-offset-4 transition-colors hover:decoration-brand";
      return href.startsWith("/") ? (
        <Link href={href} className={className}>
          {children}
        </Link>
      ) : (
        <a href={href} className={className}>
          {children}
        </a>
      );
    },
  },
};

/**
 * Shared shell for the policy pages: the standard inner-page header, then a
 * prose column; the `.prose` rules in globals.css style it.
 *
 * The text is edited in Studio (Pages → Code of conduct, Accessibility,
 * Privacy Policy, Terms of Use). Each page passes its built-in wording too,
 * which shows wherever the Studio field is empty, so the page is never blank.
 */
export function LegalPage({
  page,
  title,
  updated,
  intro,
  children,
}: {
  page: PolicyPage;
  title: string;
  /** Human-readable date the built-in text last changed, e.g. "September 25, 2026". */
  updated: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <SiteNav />
      <main id="main" className="px-6 pt-40 pb-32 md:pt-56">
        <header className="mb-20 max-w-4xl md:mb-28">
          <p className="mb-6 text-label text-muted uppercase">
            Updated {page.updated ? longDate.format(new Date(page.updated)) : updated}
          </p>
          <h1 className="text-display font-medium text-balance">{page.title?.trim() || title}</h1>
          <div className="mt-8 max-w-3xl text-lead text-ink-300">
            {page.intro.length > 0 ? <PortableText value={page.intro} components={components} /> : intro}
          </div>
        </header>
        <div className="prose max-w-3xl">
          {page.body.length > 0 ? <PortableText value={page.body} components={components} /> : children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
