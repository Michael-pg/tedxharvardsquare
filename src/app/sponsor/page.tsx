import type { Metadata } from "next";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { PhotoHero } from "@/components/site/photo-hero";
import { Reveal } from "@/components/motion/reveal";
import { PartnerWall } from "@/components/sponsor/partner-wall";
import { SquareLink } from "@/components/ui/square-link";
import { getPageCopy, getPartners, getSiteSettings, getSponsorPage, type Image as ImageContent } from "@/content";
import { eventPhotos } from "@/content/event-photos";
import { pageMetadata } from "@/lib/metadata";
import { Photo } from "@/components/ui/photo";

export async function generateMetadata(): Promise<Metadata> {
  const [copy, labels] = await Promise.all([getPageCopy("sponsorPage"), getPageCopy("siteSettings")]);
  return pageMetadata({ title: labels.navSponsor, description: copy.seoDescription, path: "/sponsor" });
}

/**
 * Sponsor: the pitch, from Studio → Pages → Sponsor. Also the dedicated page the
 * TEDx licence requires for partner logos, which may not appear on the
 * homepage; logos stay smaller than the event's own (see `PartnerWall`).
 *
 * All on black: the headline and a first ask over a photo (`PhotoHero`), the pitch set beside two photos of
 * the room, current partners, then the ask.
 */
export default async function SponsorPage() {
  const [site, page, copy, partners] = await Promise.all([
    getSiteSettings(),
    getSponsorPage(),
    getPageCopy("sponsorPage"),
    getPartners(),
  ]);
  const logoPartners = partners.filter((partner) => partner.logoOnDark ?? partner.logo);
  const photo = page?.photo ?? eventPhotos.sponsorHeader[0];
  const [lead, ...rest] = page?.body ?? [];
  // Until Studio has pitch photos, two from the last Flagship stand in: the
  // room a partner is reaching.
  const pitchPhotos = (page?.photos.length ? page.photos : eventPhotos.sponsor)
    .filter((image): image is ImageContent => Boolean(image?.src) && image?.src !== photo?.src)
    .slice(0, 2);
  const mailto = `mailto:${site.contactEmail}?subject=${encodeURIComponent(`Sponsoring ${site.name}`)}`;

  return (
    <>
      <SiteNav />
      <main id="main">
        <PhotoHero title={page?.headline ?? "Sponsor"} image={photo}>
          <SquareLink href={copy.ctaUrl}>{copy.heroCtaLabel}</SquareLink>
        </PhotoHero>

        {/* The pitch, each paragraph beside a photo of the room. */}
        {lead && (
          <section aria-label="Why partner with us" className="px-6 py-section">
            <div className="grid grid-cols-4 gap-x-6 gap-y-10 md:grid-cols-12 md:gap-y-16">
              <Reveal as="p" className="col-span-4 text-title font-medium text-balance md:col-span-7 md:row-start-1">
                {lead}
              </Reveal>
              {pitchPhotos[0] && (
                <Reveal className="col-span-3 col-start-2 md:col-span-4 md:col-start-9 md:row-start-1">
                  <Photo image={pitchPhotos[0]} className="aspect-4/5" sizes="(min-width: 768px) 33vw, 75vw" />
                </Reveal>
              )}
              {rest.length > 0 && (
                <div className="col-span-4 flex flex-col gap-4 self-end md:col-span-4 md:col-start-8 md:row-start-2">
                  {rest.map((paragraph, i) => (
                    <Reveal key={i} as="p" className="text-lead text-ink-300">
                      {paragraph}
                    </Reveal>
                  ))}
                </div>
              )}
              {pitchPhotos[1] && (
                <Reveal className="col-span-4 md:col-span-6 md:col-start-1 md:row-start-2">
                  <Photo image={pitchPhotos[1]} className="aspect-3/2" sizes="(min-width: 768px) 50vw, 100vw" />
                </Reveal>
              )}
            </div>
          </section>
        )}

        {logoPartners.length > 0 && (
          <section aria-labelledby="partners-title" className="px-6 pb-section">
            <Reveal as="h2" className="mb-10 text-display font-medium md:mb-14">
              <span id="partners-title">{copy.partnersHeading}</span>
            </Reveal>
            <Reveal>
              <PartnerWall partners={logoPartners} />
            </Reveal>
          </section>
        )}

        {/* The ask. Partners never shape the program; the TEDx licence says so. */}
        <section aria-labelledby="sponsor-ask" className="flex flex-col items-center px-6 py-section text-center">
          <Reveal as="h2" className="max-w-4xl text-display font-medium text-balance wrap-anywhere">
            <span id="sponsor-ask">{copy.ask}</span>
          </Reveal>
          <Reveal className="mt-12 flex flex-col items-center gap-5">
            <SquareLink href={copy.ctaUrl}>{copy.ctaLabel}</SquareLink>
            <a
              href={mailto}
              className="text-body text-ink-300 link-underline decoration-ink-600 hover:text-foreground"
            >
              {site.contactEmail}
            </a>
            <p className="mt-6 max-w-md text-small text-muted">
              Partners help make the event possible. As with every TEDx event, they have no say in who speaks or what is
              said.
            </p>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
