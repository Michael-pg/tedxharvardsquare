import type { PageCopy } from "./page-copy";
import type { MenuImageKey } from "./types";

export type NavItem = { label: string; href: string };
export type MenuItem = NavItem & { image: MenuImageKey };

/** Link labels are editable in Studio (Site settings → Menu); routes are not. */
type Labels = PageCopy<"siteSettings">;

/**
 * The site's links, labelled from Site settings. Hrefs are static routes under
 * `src/app`; Contact and the social links are added by the nav and footer from
 * site settings, so editors manage them in one place.
 */
export function navigation(labels: Labels) {
  const flagship = { label: labels.navFlagship, href: "/flagship" };
  const house = { label: labels.navHouse, href: "/house" };
  const speakers = { label: labels.navSpeakers, href: "/speakers" };
  const sponsor = { label: labels.navSponsor, href: "/sponsor" };
  const about = { label: labels.navAbout, href: "/about" };
  const faq = { label: labels.navFaq, href: "/faq" };

  return {
    /**
     * The three destinations that earn a place in the glass bar. Everything
     * else lives behind the menu — the bar is a wayfinding device, not a
     * sitemap. Flagship and House sit side by side: equal billing.
     */
    bar: [flagship, house, speakers] satisfies NavItem[],
    /** The menu's large links, each with its own photograph on hover. */
    menuPrimary: [
      { ...flagship, image: "flagship" },
      { ...house, image: "house" },
      { ...speakers, image: "speakers" },
      { ...sponsor, image: "sponsor" },
    ] satisfies MenuItem[],
    /** The menu's small links. Contact is added by the nav, from site settings. */
    menuSecondary: [about, faq] satisfies NavItem[],
    /** The footer's policy links. */
    policies: [
      { label: labels.navCodeOfConduct, href: "/code-of-conduct" },
      { label: labels.navAccessibility, href: "/accessibility" },
      { label: labels.navPrivacy, href: "/privacy" },
      { label: labels.navTerms, href: "/terms" },
    ] satisfies NavItem[],
    /** The footer's internal link columns. */
    programs: { title: labels.programsHeading, links: [flagship, house, speakers] },
    organization: { title: labels.organizationHeading, links: [about, sponsor, faq] },
  };
}
