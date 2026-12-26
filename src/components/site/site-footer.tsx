import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPageCopy, getSiteSettings } from "@/content";
import { navigation, type NavItem } from "@/content/navigation";
import { TEDX_PROGRAM_URL } from "@/content/tedx";
import { SquareLink } from "@/components/ui/square-link";
import { FooterGlow } from "./footer-glow";
import { BackToTop, CambridgeTime, CopyrightYear } from "./footer-meta";

/** The year in Cambridge, not on the server, whose clock runs on UTC. */
const currentYear = () =>
  new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "America/New_York" }).format(new Date());

const isExternal = (href: string) => /^https?:\/\//.test(href);

function FooterLink({ label, href }: NavItem) {
  const className =
    "group inline-flex items-center gap-1 text-lead text-ink-300 transition-colors duration-fast hover:text-foreground";
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {label}
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 text-muted transition-transform duration-fast ease-out-quart group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
        />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  if (href.startsWith("mailto:")) {
    return (
      <a href={href} className={className}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

function Column({ title, links }: { title: string; links: NavItem[] }) {
  if (links.length === 0) return null;
  return (
    <div className="lg:col-span-2">
      <h2 className="mb-5 text-small text-muted">{title}</h2>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <FooterLink {...link} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Site footer: sign-up and link columns in one row, set apart by space
 * alone, then a meta row and the lockup over a red
 * halftone glow — the hero's pixel field returning at the bottom of the page.
 * Buttons are the site's square ones.
 *
 * Everything editable (the sign-up copy, contact, social, newsletter)
 * comes from site settings, link labels included; the routes come from
 * `navigation.ts`.
 */
export async function SiteFooter() {
  const [site, copy] = await Promise.all([getSiteSettings(), getPageCopy("siteSettings")]);

  const nav = navigation(copy);
  const follow: NavItem[] = [
    ...site.social,
    ...(site.newsletterUrl ? [{ label: copy.substackLabel, href: site.newsletterUrl }] : []),
    ...(site.lumaUrl ? [{ label: copy.lumaLabel, href: site.lumaUrl }] : []),
  ];
  const columns = [
    nav.programs,
    {
      ...nav.organization,
      links: [...nav.organization.links, { label: copy.navContact, href: `mailto:${site.contactEmail}` }],
    },
    { title: copy.followHeading, links: follow },
    { title: copy.policiesHeading, links: nav.policies },
  ];

  const signUps = [
    site.newsletterUrl && { label: copy.footerSubscribeLabel, href: site.newsletterUrl, primary: true },
  ].filter((link): link is { label: string; href: string; primary: boolean } => Boolean(link));

  return (
    <footer className="relative z-10 overflow-hidden bg-background">
      {/*
        The glow covers the whole footer, so its faint tail can thin out above
        the link columns instead of starting at a visible edge below them.
      */}
      <FooterGlow />

      {/* Sign-up and links */}
      <div className="relative z-10 grid grid-cols-2 gap-x-8 gap-y-14 px-6 pt-24 md:grid-cols-4 md:pt-40 lg:grid-cols-12">
        <div className="col-span-2 md:col-span-4 lg:col-span-4 lg:pr-12">
          <h2 className="max-w-sm text-heading font-medium text-balance">{copy.footerBody}</h2>
          {signUps.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {signUps.map((link) => (
                <SquareLink key={link.href} href={link.href} variant={link.primary ? "primary" : "secondary"}>
                  {link.label}
                </SquareLink>
              ))}
            </div>
          )}
        </div>

        <nav aria-label="Footer" className="contents">
          {columns.map((column) => (
            <Column key={column.title} {...column} />
          ))}
        </nav>
      </div>

      <div className="relative mt-20 md:mt-28">

        <div className="relative flex flex-col gap-3 px-6 md:flex-row md:items-center md:justify-between">
          <CambridgeTime />
          <BackToTop label={copy.backToTopLabel} />
          <p className="text-small text-muted">
            © <CopyrightYear rendered={currentYear()} /> {site.name} · Created by{" "}
            <a
              href="https://www.michaelperezgelinas.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-ink-600 underline-offset-4 transition-colors duration-fast hover:text-foreground hover:decoration-brand"
            >
              mpg.design
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
        {/* TEDx licence terms require this line, in this wording. */}
        <p className="relative mt-3 px-6 text-small text-muted">
          This independent{" "}
          <a
            href={TEDX_PROGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-ink-600 underline-offset-4 transition-colors duration-fast hover:text-foreground hover:decoration-brand"
          >
            TEDx
          </a>{" "}
          event is operated under license from TED.
        </p>

        <div className="relative px-6 pt-16 pb-16 md:pt-24 md:pb-28">
          <Image
            src="/brand/tedx-harvard-square-white-trim.png"
            alt={site.name}
            width={1842}
            height={516}
            sizes="85vw"
            className="h-auto w-17/20"
          />
        </div>
      </div>
    </footer>
  );
}
