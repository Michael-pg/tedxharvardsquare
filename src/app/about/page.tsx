import type { Metadata } from "next";
import Image from "next/image";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { PhotoHero } from "@/components/site/photo-hero";
import { Reveal } from "@/components/motion/reveal";
import { SquareLink } from "@/components/ui/square-link";
import { getPageCopy, getTeam, type Image as ImageContent } from "@/content";
import {
  TEDX_PROGRAM_URL,
  TED_PROGRAMS_URL,
  aboutTed,
  aboutTedx,
} from "@/content/tedx";
import { eventPhotos } from "@/content/event-photos";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy("aboutPage");
  return pageMetadata({
    title: copy.title,
    description: copy.seoDescription,
    path: "/about",
  });
}

const focusOf = (image: ImageContent) =>
  `${(image.focus?.x ?? 0.5) * 100}% ${(image.focus?.y ?? 0.5) * 100}%`;

/** Gallery columns by photo count, so two or three photos still fill the row. */
const GALLERY_COLUMNS = [
  "",
  "",
  "md:grid-cols-2",
  "md:grid-cols-3",
  "md:grid-cols-4",
];

/**
 * About: who we are and the ways into Flagship and House (Studio → Pages →
 * About) over a full-screen photo (`PhotoHero`), a gallery, the team, then the "About TEDx"
 * and "About TED" sections the TEDx licence requires on every event's About
 * page, word for word (`@/content/tedx`).
 *
 * The photos are from the last Flagship and appear only here
 * (`@/content/event-photos`). The
 * team, names and roles only, renders only when Team member documents exist.
 */
export default async function AboutPage() {
  const [copy, team] = await Promise.all([getPageCopy("aboutPage"), getTeam()]);

  const [feature, ...gallery]: ImageContent[] = eventPhotos.about;
  const people = team.filter((member) => member.name);

  return (
    <>
      <SiteNav />
      <main id="main">
        <PhotoHero title={copy.title} lead={copy.body} image={feature}>
          <SquareLink href="/flagship">{copy.flagshipLabel}</SquareLink>
          <SquareLink href="/house" variant="secondary">
            {copy.houseLabel}
          </SquareLink>
        </PhotoHero>

        <div className="px-6 pt-24 pb-32 md:pt-40">
          {gallery.length >= 2 && (
            <Reveal
              stagger
              className={`mb-24 grid grid-cols-2 gap-x-6 gap-y-6 md:mb-40 ${GALLERY_COLUMNS[gallery.length]}`}
            >
              {gallery.map((image, i) => (
                <div
                  key={image.src}
                  className={`relative overflow-hidden bg-ink-900 ${i % 2 === 0 ? "aspect-4/5" : "mt-12 aspect-4/5 md:mt-24"}`}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    style={{ objectPosition: focusOf(image) }}
                    className="object-cover"
                  />
                </div>
              ))}
            </Reveal>
          )}

          {people.length > 0 && (
            <section aria-labelledby="about-team" className="mb-24 md:mb-40">
              <Reveal
                as="h2"
                className="max-w-4xl text-title font-medium text-balance"
              >
                <span id="about-team">{copy.teamHeading}</span>
              </Reveal>
              <Reveal
                as="ul"
                stagger
                className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 md:mt-20 lg:grid-cols-4"
              >
                {people.map((member) => (
                  <li key={member.slug}>
                    <h3 className="text-heading font-medium">{member.name}</h3>
                    <p className="mt-1 text-small text-muted">{member.role}</p>
                  </li>
                ))}
              </Reveal>
            </section>
          )}

          <div className="flex max-w-5xl flex-col gap-20 md:gap-28">
            <section
              aria-labelledby="about-tedx"
              className="grid grid-cols-4 gap-x-6 gap-y-6 md:grid-cols-12"
            >
              <Reveal
                as="h2"
                className="col-span-4 text-title font-medium md:col-span-4"
              >
                <span id="about-tedx">About TEDx</span>
              </Reveal>
              <Reveal className="col-span-4 flex flex-col items-start gap-8 md:col-span-8">
                <p className="max-w-3xl text-body text-ink-200">{aboutTedx}</p>
                <SquareLink href={TEDX_PROGRAM_URL} variant="secondary">
                  About the TEDx program
                </SquareLink>
              </Reveal>
            </section>

            <section
              aria-labelledby="about-ted"
              className="grid grid-cols-4 gap-x-6 gap-y-6 md:grid-cols-12"
            >
              <Reveal
                as="h2"
                className="col-span-4 text-title font-medium md:col-span-4"
              >
                <span id="about-ted">About TED</span>
              </Reveal>
              <Reveal className="col-span-4 flex flex-col items-start gap-4 md:col-span-8">
                {aboutTed.map((paragraph, i) => (
                  <p key={i} className="max-w-3xl text-body text-ink-200">
                    {paragraph}
                  </p>
                ))}
                <div className="mt-4">
                  <SquareLink href={TED_PROGRAMS_URL} variant="secondary">
                    TED&apos;s programs and initiatives
                  </SquareLink>
                </div>
              </Reveal>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
