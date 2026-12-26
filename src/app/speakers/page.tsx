import type { Metadata } from "next";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { SplitReveal } from "@/components/motion/split-reveal";
import { Reveal } from "@/components/motion/reveal";
import { DotField } from "@/components/home/dot-field";
import { SquareLink } from "@/components/ui/square-link";
import { FacesInDots } from "@/components/speakers/faces-in-dots";
import {
  SpeakerArchive,
  type ArchiveEdition,
} from "@/components/speakers/speaker-archive";
import {
  getEditions,
  getPageCopy,
  getSpeakerArchive,
  getSpeakers,
} from "@/content";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy("speakersPage");
  return pageMetadata({
    title: copy.title,
    description: copy.seoDescription,
    path: "/speakers",
  });
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

/**
 * The speaker archive: every edition on one page, newest first. The page-wide
 * dot field, faded back a little from home's, runs the whole way down: it
 * keeps clear of the portraits and their captions, and hands over to the footer's glow.
 */
export default async function SpeakersPage() {
  const [editions, speakers, everyone, copy] = await Promise.all([
    getEditions(),
    getSpeakerArchive(),
    getSpeakers(),
    getPageCopy("speakersPage"),
  ]);

  // Editions with a lineup, newest first. The archive query already orders
  // speakers by lineup position, so filtering keeps display order.
  const archive: ArchiveEdition[] = editions
    .map((edition) => ({
      slug: edition.slug,
      number: edition.number,
      year: edition.year,
      theme: edition.theme,
      when: edition.date
        ? dateFormat.format(new Date(edition.date))
        : String(edition.year),
      venue:
        edition.venue?.name && edition.venue.name !== "Venue TBA"
          ? edition.venue.name
          : undefined,
      speakers: speakers.filter((s) => s.editionYear === edition.year),
      performers: everyone
        .filter((p) => p.kind === "performer" && p.editionSlug === edition.slug)
        .map((p) => ({ name: p.name, credit: p.credit })),
    }))
    .filter((edition) => edition.speakers.length > 0);

  // The newest lineup's portraits, for the dots at the top.
  const faces = (archive[0]?.speakers ?? []).flatMap((s) =>
    s.headshot?.src ? [s.headshot] : [],
  );

  // The next edition, until its lineup is in the archive.
  const upcoming = editions.find(
    (e) => e.status !== "past" && !archive.some((a) => a.slug === e.slug),
  );
  const upcomingWhen = upcoming?.date
    ? dateFormat.format(new Date(upcoming.date))
    : upcoming?.page?.month;
  const upcomingVenue =
    upcoming?.venue?.name !== "Venue TBA" ? upcoming?.venue?.name : undefined;

  return (
    <>
      <SiteNav />
      <DotField strength={0.7} />
      <main id="main" className="relative px-6 pb-32">
        {/* The faces of the next edition, in dots, behind the page's name. */}
        <header className="relative mb-24 flex min-h-svh flex-col justify-end pt-40 pb-12 md:mb-40 md:pb-16">
          <FacesInDots
            images={faces}
            className="absolute -inset-x-6 top-0 h-3/5 md:left-1/2 md:h-full"
          />
          <div data-dot-clear className="relative">
            <SplitReveal
              as="h1"
              by="lines"
              onScroll={false}
              className="text-mega font-medium"
            >
              {copy.title}
            </SplitReveal>
            <Reveal
              delay={0.2}
              onScroll={false}
              className="mt-8 flex flex-col gap-6 md:mt-12 md:max-w-xl"
            >
              <p className="text-title font-medium text-balance">
                {copy.statement}
              </p>
              <p className="max-w-md text-lead text-pretty text-ink-300">
                {copy.about}
              </p>
            </Reveal>
          </div>
        </header>

        {upcoming ? (
          <section
            aria-labelledby="next-edition"
            className="mb-24 grid grid-cols-4 items-end gap-x-6 gap-y-8 md:mb-32 md:grid-cols-12"
          >
            <Reveal className="col-span-4 md:col-span-8">
              <div data-dot-clear className="flex flex-col items-start gap-4">
                <h2
                  id="next-edition"
                  className="text-title font-medium text-balance"
                >
                  {upcoming.theme
                    ? `Edition ${upcoming.number}: ${upcoming.theme}`
                    : `Edition ${upcoming.number}`}
                </h2>
                <p className="text-lead text-ink-300">
                  {[upcomingWhen, upcomingVenue].filter(Boolean).join(" · ")}
                </p>
                <p className="text-body text-muted">
                  {upcoming.page?.speakersNote ?? copy.lineupNote}
                </p>
                <div className="mt-4">
                  <SquareLink href="/flagship" variant="secondary">
                    {copy.flagshipLabel}
                  </SquareLink>
                </div>
              </div>
            </Reveal>
          </section>
        ) : null}

        {archive.length > 0 ? (
          <SpeakerArchive
            editions={archive}
            alsoOnStageHeading={copy.alsoOnStageHeading}
            labels={copy}
          />
        ) : (
          <p className="text-body text-muted">{copy.emptyArchive}</p>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
