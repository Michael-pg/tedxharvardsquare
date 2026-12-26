import type { Metadata } from "next";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { SplitReveal } from "@/components/motion/split-reveal";
import { Reveal } from "@/components/motion/reveal";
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
 * The speaker archive: every edition on one page, newest first. The dots
 * are the people: the lineup's faces at the top, then each portrait as it
 * develops. No field behind them, so the two never compete.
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
      <main id="main" className="relative px-6 pb-32">
        {/* The title starts at the top left, the opposite corner from Flagship's:
            this is a page beneath it. The next edition's faces sit low on the
            right and fade out toward the words. */}
        <header className="relative -mx-6 mb-24 min-h-svh overflow-hidden px-6 pt-28 pb-12 md:mb-40 md:pt-40">
          <FacesInDots
            images={faces}
            className="absolute top-1/3 -right-12 bottom-0 left-1/5 md:top-1/6 md:right-0 md:left-1/2"
          />
          <div className="relative">
            <SplitReveal
              as="h1"
              by="lines"
              onScroll={false}
              className="text-hero font-medium"
            >
              {copy.title}
            </SplitReveal>
            <Reveal as="p" delay={0.2} onScroll={false} className="mt-6 max-w-md text-lead text-pretty text-ink-300 md:mt-8">
              {copy.about}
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
